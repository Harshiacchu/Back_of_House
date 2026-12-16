import { useEffect, useState } from 'react';

import { useInView } from '../../../hooks/useInView.js';
import './BoardingPass.css';

const PLANE =
  'M0 -14 L2.5 -5 L13 2 L13 5 L2.5 1.5 L2 9 L6 12 L6 14 L0 12.5 L-6 14 L-6 12 L-2 9 L-2.5 1.5 L-13 5 L-13 2 L-2.5 -5 Z';

// The severity bands, as the classes on the pass. Each carries an example score and finding.
const CLASSES = [
  {
    tone: 'low',
    name: 'Minor',
    range: '0–19',
    score: 8,
    text: 'Signage, paperwork, a missing hair net.',
  },
  {
    tone: 'medium',
    name: 'Concerns',
    range: '20–49',
    score: 34,
    text: 'Hygiene and equipment problems.',
  },
  {
    tone: 'high',
    name: 'Serious',
    range: '50–100',
    score: 72,
    text: 'Pests. Unsafe food temperatures.',
  },
];

const TRENDS = {
  Improving: { scores: [58, 49, 44, 37, 30, 22], caption: 'Fewer problems every visit.' },
  Steady: { scores: [24, 27, 23, 26, 24, 25], caption: 'Same kitchen, every time.' },
  Slipping: { scores: [14, 18, 27, 33, 42, 55], caption: 'Getting worse. Worth a second look.' },
};

// Gauge geometry: a half dial centred at (120, 124), 0 on the left, 100 on the right.
const CX = 120;
const CY = 124;
const R = 96;
const TICKS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const angleFor = (score) => Math.PI * (1 - score / 100);
const pointAt = (score, r = R) => [
  CX + r * Math.cos(angleFor(score)),
  CY - r * Math.sin(angleFor(score)),
];
function arc(from, to) {
  const [x1, y1] = pointAt(from);
  const [x2, y2] = pointAt(to);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

// Flight path geometry: six inspections left to right, cleaner (lower score) higher up.
const W = 360;
const H = 170;
const PAD = 22;
const xAt = (i, n) => PAD + (i * (W - 2 * PAD)) / (n - 1);
const yAt = (score) => PAD + ((H - 2 * PAD) * score) / 70;
const routeOf = (scores) =>
  scores
    .map((s, i) => `${i ? 'L' : 'M'}${xAt(i, scores.length).toFixed(1)} ${yAt(s).toFixed(1)}`)
    .join(' ');

// Stop 3 as a boarding pass. Its class is the severity band: pick one and the gauge needle
// swings to an example score. The stub's flight path is the kitchen's trajectory, with the
// flyover's plane flying it.
export default function BoardingPass() {
  const [ref, inView] = useInView({ threshold: 0.35 });
  const [picked, setPicked] = useState(1);
  const [trend, setTrend] = useState('Improving');
  const [shown, setShown] = useState(0);
  const current = CLASSES[picked];
  const target = inView ? current.score : 0;

  // Count the big number toward the needle's score.
  useEffect(() => {
    let frame;
    const tick = () => {
      setShown((s) => {
        if (s === target) return s;
        const next = s + Math.sign(target - s) * Math.max(1, Math.round(Math.abs(target - s) / 8));
        frame = requestAnimationFrame(tick);
        return next;
      });
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const { scores, caption } = TRENDS[trend];
  const route = routeOf(scores);
  // One stop per inspection along the route, oldest first.
  const stops = scores.map((score, n) => ({
    id: `${trend}-inspection-${n + 1}`,
    x: xAt(n, scores.length),
    y: yAt(score),
    delay: n * 150,
  }));
  const needle = (target / 100) * 180 - 90;

  return (
    <article ref={ref} className="boarding-pass" aria-label="Boarding pass: how we score a kitchen">
      <div className="boarding-pass__main">
        <header className="boarding-pass__band">
          <span>Boarding pass</span>
          <span>Back of House · BOS</span>
        </header>

        <dl className="boarding-pass__fields">
          <div>
            <dt>Passenger</dt>
            <dd>Any Boston kitchen</dd>
          </div>
          <div>
            <dt>From</dt>
            <dd>The inspection</dd>
          </div>
          <div>
            <dt>To</dt>
            <dd>Your table</dd>
          </div>
        </dl>

        <div className="boarding-pass__score">
          <div className="boarding-pass__gauge">
            <svg viewBox="0 0 240 140" aria-hidden="true">
              <path className="boarding-pass__arc boarding-pass__arc--low" d={arc(0, 19)} />
              <path className="boarding-pass__arc boarding-pass__arc--medium" d={arc(20, 49)} />
              <path className="boarding-pass__arc boarding-pass__arc--high" d={arc(50, 100)} />
              {TICKS.map((t) => {
                const [x1, y1] = pointAt(t, R - 18);
                const [x2, y2] = pointAt(t, R - (t % 50 ? 24 : 30));
                return (
                  <line key={t} className="boarding-pass__tick" x1={x1} y1={y1} x2={x2} y2={y2} />
                );
              })}
              <g className="boarding-pass__needle" style={{ transform: `rotate(${needle}deg)` }}>
                <line x1={CX} y1={CY} x2={CX} y2={CY - R + 26} />
                <circle cx={CX} cy={CY} r="8" />
              </g>
            </svg>
            <p className={`boarding-pass__number boarding-pass__number--${current.tone}`}>
              {shown}
              <span>/100</span>
            </p>
          </div>

          <div className="boarding-pass__classes">
            <p className="boarding-pass__label" id="pass-class">
              Class · weighed, not counted
            </p>
            <div className="boarding-pass__options" role="group" aria-labelledby="pass-class">
              {CLASSES.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  className={`boarding-pass__class boarding-pass__class--${c.tone}`}
                  aria-pressed={picked === i}
                  onClick={() => setPicked(i)}
                >
                  <strong>{c.name}</strong>
                  <span>{c.range}</span>
                </button>
              ))}
            </div>
            <p className="boarding-pass__finding" aria-live="polite">
              <strong>Example: {current.score}/100.</strong> {current.text}
            </p>
          </div>
        </div>
      </div>

      <div className="boarding-pass__stub">
        <p className="boarding-pass__label" id="pass-route">
          Flight path · where it’s headed
        </p>
        <div className="boarding-pass__options" role="group" aria-labelledby="pass-route">
          {Object.keys(TRENDS).map((name) => (
            <button
              key={name}
              type="button"
              className="boarding-pass__trend"
              aria-pressed={trend === name}
              onClick={() => setTrend(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <svg
          className={`boarding-pass__route boarding-pass__route--${trend.toLowerCase()}`}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`${trend}: severity went from ${scores[0]} to ${scores.at(-1)} over six inspections`}
        >
          <text className="boarding-pass__axis" x="0" y="12">
            Cleaner ↑
          </text>
          <path key={trend} className="boarding-pass__line" d={route} pathLength="1" />
          {stops.map((stop) => (
            <circle
              key={stop.id}
              className="boarding-pass__stop"
              cx={stop.x}
              cy={stop.y}
              r="5"
              style={{ animationDelay: `${stop.delay}ms` }}
            />
          ))}
          <path
            key={`${trend}-plane`}
            className="boarding-pass__plane"
            d={PLANE}
            style={{ offsetPath: `path('${route}')` }}
          />
        </svg>
        <p className="boarding-pass__caption" aria-live="polite">
          <strong>{trend}.</strong> {caption}
        </p>
      </div>
    </article>
  );
}

// Takes no props.
BoardingPass.propTypes = {};
