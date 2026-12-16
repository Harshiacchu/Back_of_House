import PropTypes from 'prop-types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { getHeatmap } from '../../../api/restaurants.js';
import { useFetch } from '../../../hooks/useFetch.js';
import { MAP_HEIGHT, MAP_WIDTH } from '../bostonMap.js';
import { DISHES } from '../flyoverDishes.js';
import {
  bandOf,
  clamp01,
  cssTransform,
  ease,
  latestScores,
  neighborhoodStats,
  projectPoint,
  toMap,
  tourOrder,
} from '../flyoverMath.js';
import FlyoverMap from './FlyoverMap.jsx';
import './Flyover.css';

const INTRO_S = 2.2; // top-down city view tilting into the first stop
const FLIGHT_S = 1.4; // flying between two neighborhoods
const DWELL_S = 2.6; // time spent over each neighborhood
const TILT = 52;
const MIN_KITCHENS = 5; // smaller groups (e.g. two Chestnut Hill kitchens) get no pin
const LABEL_GAP = 26;
// The raised photo over the visited pin (see .flyover__head): 88px across, its bottom 164px
// tall with the stem, plus a little air. Labels start 12px right of their pin.
const HEAD_HALF_WIDTH = 50;
const HEAD_HEIGHT = 172;
const LABEL_OFFSET = 12;

// How long the current stop lasts before the plane leaves for the next one.
const legSeconds = (firstLeg) => (firstLeg ? INTRO_S : 0) + FLIGHT_S + DWELL_S;

const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Turns the heatmap into SVG dot paths, legend counts and one tour stop per neighborhood.
function useCityData() {
  const { data, error } = useFetch(getHeatmap);
  return useMemo(() => {
    if (!data) return { error };
    const latest = latestScores(data);
    const paths = { clean: [], minor: [], serious: [] };
    data.points.forEach(([lng, lat], i) => {
      if (latest[i] === null) return;
      const [x, y] = toMap(lng, lat);
      paths[bandOf(latest[i])].push(`M${x.toFixed(1)} ${y.toFixed(1)}h0`);
    });
    const stops = tourOrder(
      neighborhoodStats(data, latest).filter(
        (s) => s.name !== 'Boston' && s.kitchens >= MIN_KITCHENS,
      ),
    );
    return {
      dots: Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, v.join('')])),
      counts: Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, v.length])),
      stops,
    };
  }, [data, error]);
}

// Camera position for the stage size: where the map sits on screen and how far it zooms.
function framing(width, height) {
  const wide = width >= 900;
  const fitWidth = wide ? width * 0.6 : width;
  const fit = Math.min(fitWidth / MAP_WIDTH, height / MAP_HEIGHT) * 0.95;
  return {
    fit,
    tourZoom: Math.max(fit * 2.7, 1.05),
    overviewAnchor: [wide ? width * 0.66 : width / 2, height / 2],
    stopAnchor: [wide ? width * 0.66 : width / 2, height * (wide ? 0.62 : 0.72)],
    perspectiveOrigin: [wide ? width * 0.66 : width / 2, height * 0.22],
    // On wide screens the text panel covers the left edge; pins there would sit under it.
    panelEdge: wide ? Math.min(width, 480) : 0,
  };
}

export default function Flyover({ children }) {
  const { dots, counts, stops, error } = useCityData();
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  // Whether the plane has left the opening view yet (the first leg includes the tilt-in).
  const [flown, setFlown] = useState(false);

  const stageRef = useRef(null);
  const planeRef = useRef(null);
  const jetRef = useRef(null);
  const pinRefs = useRef([]);
  const labelWidths = useRef([]);
  // Mutable animation state, read by the frame loop without re-rendering.
  const anim = useRef({ start: 0, flightStart: 0, from: null, prev: 0, size: [0, 0], active: 0 });

  const stopCount = stops?.length ?? 0;
  const current = stops?.[active];

  const goTo = useCallback(
    (index) => {
      if (!stopCount) return;
      const a = anim.current;
      a.from = a.camera ? { ...a.camera } : null;
      a.prev = a.active;
      a.active = (index + stopCount) % stopCount;
      a.flightStart = performance.now();
      setActive(a.active);
      setFlown(true);
    },
    [stopCount],
  );

  // Auto-advance through the neighborhoods while playing.
  useEffect(() => {
    if (!playing || !stopCount) return undefined;
    const timer = setTimeout(() => goTo(active + 1), legSeconds(!flown) * 1000);
    return () => clearTimeout(timer);
  }, [playing, active, stopCount, goTo, flown]);

  // The frame loop: moves the camera, the plane and the pins by writing styles directly.
  useEffect(() => {
    const stage = stageRef.current;
    const plane = planeRef.current;
    if (!stage || !plane) return undefined;
    const a = anim.current;
    const reduced = prefersReducedMotion();
    a.start = performance.now();

    const resize = new ResizeObserver(([entry]) => {
      a.size = [entry.contentRect.width, entry.contentRect.height];
      a.top = stage.getBoundingClientRect().top + window.scrollY;
    });
    resize.observe(stage);

    let visible = true;
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    seen.observe(stage);

    let frame;
    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      const [width, stageHeight] = a.size;
      // Frame the camera on the part of the stage that fits on screen.
      const height = Math.min(stageHeight, window.innerHeight - a.top);
      if (!visible || !width || document.hidden) return;
      const view = framing(width, height);
      const t = (now - a.start) / 1000;
      const list = a.stops;
      const target = list?.[a.active];
      const overview = {
        cx: MAP_WIDTH / 2,
        cy: MAP_HEIGHT / 2,
        ax: view.overviewAnchor[0],
        ay: view.overviewAnchor[1],
        zoom: view.fit,
        spin: 0,
        tilt: 0,
      };
      let camera = overview;
      if (target) {
        const sway = reduced ? 0 : Math.sin(t * 0.11) * 5;
        const goal = {
          cx: target.x,
          cy: target.y,
          ax: view.stopAnchor[0],
          ay: view.stopAnchor[1],
          zoom: view.tourZoom,
          spin: -10 + sway,
          tilt: TILT,
        };
        // First arrival tilts in from the overview; later ones fly from the last camera.
        const first = a.flightStart === 0;
        const from = first ? overview : (a.from ?? goal);
        const since = first ? t - 0.4 : (now - a.flightStart) / 1000;
        const k = reduced ? 1 : ease(clamp01(since / (first ? INTRO_S : FLIGHT_S)));
        const lerp = (key) => from[key] + (goal[key] - from[key]) * k;
        const dip = first ? 1 : 1 - 0.22 * Math.sin(Math.PI * k);
        camera = {
          cx: lerp('cx'),
          cy: lerp('cy'),
          ax: lerp('ax'),
          ay: lerp('ay'),
          zoom: lerp('zoom') * dip,
          spin: lerp('spin'),
          tilt: lerp('tilt'),
        };

        // The plane flies the leg it is on, then fades out over the stop.
        const leg = list[a.prev] ?? target;
        const jx = leg.x + (target.x - leg.x) * k;
        const jy = leg.y + (target.y - leg.y) * k;
        const heading = (Math.atan2(target.y - leg.y, target.x - leg.x) * 180) / Math.PI + 90;
        jetRef.current?.setAttribute(
          'transform',
          `translate(${jx.toFixed(1)} ${jy.toFixed(1)}) rotate(${heading.toFixed(1)}) scale(${(1 / camera.zoom).toFixed(3)})`,
        );
        jetRef.current?.setAttribute('opacity', first || k >= 1 ? '0' : '1');
      }
      a.camera = camera;
      const { transform, transformOrigin } = cssTransform(camera);
      plane.style.transformOrigin = transformOrigin;
      plane.style.transform = transform;
      stage.style.perspectiveOrigin = `${view.perspectiveOrigin[0]}px ${view.perspectiveOrigin[1]}px`;

      // Pins: project, then hide labels that would collide with a more important one.
      if (!list) return;
      const placed = [];
      const order = list
        .map((stop, i) => ({
          stop,
          i,
          p: projectPoint(camera, view.perspectiveOrigin, stop.x, stop.y),
        }))
        // The visited neighborhood claims its label space first, then the busiest ones.
        .sort(
          (p, q) => (q.i === a.active) - (p.i === a.active) || q.stop.kitchens - p.stop.kitchens,
        );
      let head = null;
      for (const { i, p } of order) {
        const el = pinRefs.current[i];
        if (!el) continue;
        const onScreen = p.x > view.panelEdge && p.x < width + 40 && p.y > -40 && p.y < height + 40;
        // A label also has to stay out from under the raised photo over the visited pin.
        labelWidths.current[i] ??= el.querySelector('.flyover__label')?.offsetWidth ?? 120;
        const underHead =
          head &&
          p.y > head.y - HEAD_HEIGHT &&
          p.y < head.y + LABEL_GAP &&
          p.x + LABEL_OFFSET < head.x + HEAD_HALF_WIDTH &&
          p.x + LABEL_OFFSET + labelWidths.current[i] > head.x - HEAD_HALF_WIDTH;
        const clear =
          !underHead &&
          placed.every(([x, y]) => Math.abs(x - p.x) > 90 || Math.abs(y - p.y) > LABEL_GAP);
        if (i === a.active) head = p;
        if (onScreen && (clear || i === a.active)) placed.push([p.x, p.y]);
        el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
        el.style.zIndex = String(i === a.active ? 2000 : Math.round(1000 + p.z));
        el.dataset.label = onScreen && (clear || i === a.active) ? 'show' : 'hide';
        el.style.visibility = onScreen ? 'visible' : 'hidden';
      }
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
    };
  }, []);

  useEffect(() => {
    anim.current.stops = stops;
  }, [stops]);

  const total = counts ? counts.clean + counts.minor + counts.serious : 0;
  const dish = current ? DISHES[current.name] : null;

  return (
    <section className="flyover" aria-labelledby="intro-title">
      <div className="flyover__stage" ref={stageRef}>
        <div className="flyover__plane" ref={planeRef}>
          <FlyoverMap dots={dots} activeHood={current?.name} />
          <svg
            className="flyover__overlay"
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
            aria-hidden="true"
          >
            <g ref={jetRef} opacity="0">
              <path
                className="flyover__jet"
                d="M0 -14 L2.5 -5 L13 2 L13 5 L2.5 1.5 L2 9 L6 12 L6 14 L0 12.5 L-6 14 L-6 12 L-2 9 L-2.5 1.5 L-13 5 L-13 2 L-2.5 -5 Z"
              />
            </g>
          </svg>
        </div>

        <div className="flyover__pins">
          {stops?.map((stop, i) => {
            const isActive = i === active;
            const photo = isActive ? DISHES[stop.name] : null;
            return (
              <button
                key={stop.name}
                type="button"
                ref={(el) => {
                  pinRefs.current[i] = el;
                }}
                className={`flyover__pin ${isActive ? 'flyover__pin--active' : ''}`}
                onClick={() => {
                  setPlaying(false);
                  goTo(i);
                }}
                aria-label={`${stop.name}: ${stop.kitchens} kitchens, ${percent(stop.clean, stop.kitchens)}% clean at their latest inspection`}
                aria-pressed={isActive}
              >
                {isActive && (
                  <span className="flyover__head" aria-hidden="true">
                    {photo ? (
                      <img src={photo.src} alt="" width="160" height="160" decoding="async" />
                    ) : (
                      <span className="flyover__head-stat">
                        {percent(stop.clean, stop.kitchens)}
                        <small>% clean</small>
                      </span>
                    )}
                  </span>
                )}
                <span className="flyover__dot" aria-hidden="true" />
                <span className="flyover__label" aria-hidden="true">
                  {stop.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flyover__panel">
        {children}

        <div className="flyover__card" aria-live="polite">
          {current ? (
            <>
              {playing && (
                <span
                  key={active}
                  className="flyover__progress"
                  style={{ animationDuration: `${legSeconds(!flown)}s` }}
                  aria-hidden="true"
                />
              )}
              <p className="flyover__card-kicker">
                Now over · stop {active + 1} of {stopCount}
              </p>
              <h2 className="flyover__card-title">{current.name}</h2>
              <dl className="flyover__facts">
                <div>
                  <dt>Kitchens</dt>
                  <dd>{current.kitchens}</dd>
                </div>
                <div>
                  <dt>Clean last time</dt>
                  <dd>{percent(current.clean, current.kitchens)}%</dd>
                </div>
                <div>
                  <dt>Serious</dt>
                  <dd>{current.serious}</dd>
                </div>
              </dl>
              {dish && <p className="flyover__card-dish">Pictured: {dish.dish}</p>}
              <Link
                className="flyover__card-link"
                to={`/restaurants?neighborhood=${encodeURIComponent(current.name)}`}
              >
                See {current.name} kitchens →
              </Link>
            </>
          ) : (
            <p className="flyover__card-kicker">
              {error
                ? 'The city map could not load its kitchens.'
                : 'Loading every kitchen in the city…'}
            </p>
          )}
        </div>

        <div className="flyover__controls">
          <button
            type="button"
            className="flyover__ctrl"
            onClick={() => goTo(active - 1)}
            disabled={!stopCount}
          >
            <span aria-hidden="true">←</span>
            <span className="visually-hidden">Previous neighborhood</span>
          </button>
          <button
            type="button"
            className="flyover__ctrl flyover__ctrl--wide"
            data-tour="flyover-play"
            onClick={() => {
              // Play takes off for the next stop at once instead of waiting out this one.
              if (!playing) goTo(active + 1);
              setPlaying((p) => !p);
            }}
            disabled={!stopCount}
          >
            {playing ? 'Pause tour' : 'Play tour'}
          </button>
          <button
            type="button"
            className="flyover__ctrl"
            onClick={() => goTo(active + 1)}
            disabled={!stopCount}
          >
            <span aria-hidden="true">→</span>
            <span className="visually-hidden">Next neighborhood</span>
          </button>
          <label className="flyover__jump" data-tour="flyover-jump">
            <span className="visually-hidden">Fly to a neighborhood</span>
            <select
              value={current?.name ?? ''}
              onChange={(e) => {
                setPlaying(false);
                goTo(stops.findIndex((s) => s.name === e.target.value));
              }}
              disabled={!stopCount}
            >
              {stops?.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {counts && (
          <ul
            className="flyover__legend"
            aria-label="Every kitchen on the map, by latest inspection"
          >
            <li>
              <span className="flyover__swatch flyover__swatch--clean" aria-hidden="true" />
              {counts.clean.toLocaleString()} clean
            </li>
            <li>
              <span className="flyover__swatch flyover__swatch--minor" aria-hidden="true" />
              {counts.minor.toLocaleString()} with issues
            </li>
            <li>
              <span className="flyover__swatch flyover__swatch--serious" aria-hidden="true" />
              {counts.serious.toLocaleString()} serious
            </li>
            <li className="flyover__legend-total">{total.toLocaleString()} kitchens mapped</li>
          </ul>
        )}
      </div>
    </section>
  );
}

Flyover.propTypes = {
  // Headline and calls to action shown above the tour card.
  children: PropTypes.node,
};
