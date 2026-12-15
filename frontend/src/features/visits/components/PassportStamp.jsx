import PropTypes from 'prop-types';
import { useId } from 'react';

import './PassportStamp.css';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

// Outer and inner borders for each stamp shape, drawn in a 160 x 160 box.
const FRAMES = {
  circle: {
    outer: <circle cx="80" cy="80" r="72" />,
    inner: <circle cx="80" cy="80" r="62" />,
    arc: 'M 28 80 A 52 52 0 0 1 132 80',
    arcBottom: 'M 30 86 A 50 50 0 0 0 130 86',
  },
  oval: {
    outer: <ellipse cx="80" cy="80" rx="76" ry="56" />,
    inner: <ellipse cx="80" cy="80" rx="67" ry="47" />,
    arc: 'M 24 80 A 56 38 0 0 1 136 80',
    arcBottom: 'M 26 86 A 54 36 0 0 0 134 86',
  },
  rect: {
    outer: <rect x="8" y="22" width="144" height="116" rx="10" />,
    inner: <rect x="16" y="30" width="128" height="100" rx="5" />,
  },
  octagon: {
    outer: <polygon points="52,8 108,8 152,52 152,108 108,152 52,152 8,108 8,52" />,
    inner: <polygon points="56,18 104,18 142,56 142,104 104,142 56,142 18,104 18,56" />,
  },
};

// A rubber-stamp impression: double border, the neighborhood, the date, worn uneven ink.
export default function PassportStamp({ stamp, size = 132, className = '' }) {
  const id = useId().replace(/:/g, '');
  const frame = FRAMES[stamp.shape] ?? FRAMES.circle;
  const name = stamp.neighborhood.toUpperCase();
  const date = dateFormat.format(new Date(stamp.date)).toUpperCase();
  const curved = Boolean(frame.arc);
  const nameSize = name.length > 13 ? 10 : 12.5;

  return (
    <svg
      className={`passport-stamp ${className}`.trim()}
      viewBox="0 0 160 160"
      width={size}
      height={size}
      style={{ '--stamp-ink': stamp.ink, '--stamp-tilt': `${stamp.tilt}deg` }}
      role="img"
      aria-label={`${stamp.neighborhood} stamp, ${date}, first review at ${stamp.restaurant}`}
    >
      <defs>
        {/* Wobble the edges and knock holes in the ink, like a real stamp pressed by hand. */}
        <filter id={`ink-${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed={stamp.tilt + 20}
            result="grain"
          />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.2" result="wobbly" />
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.06 0.11"
            numOctaves="3"
            seed={stamp.tilt + 3}
            result="blotch"
          />
          <feColorMatrix
            in="blotch"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.75"
            result="wear"
          />
          <feComposite in="wobbly" in2="wear" operator="in" />
        </filter>
        {curved && (
          <>
            <path id={`top-${id}`} d={frame.arc} />
            <path id={`bottom-${id}`} d={frame.arcBottom} />
          </>
        )}
      </defs>

      <g className="passport-stamp__ink" filter={`url(#ink-${id})`}>
        <g className="passport-stamp__lines">
          {frame.outer}
          {frame.inner}
        </g>
        {curved ? (
          <>
            <text className="passport-stamp__arc" fontSize={nameSize}>
              <textPath href={`#top-${id}`} startOffset="50%" textAnchor="middle">
                {name}
              </textPath>
            </text>
            <text className="passport-stamp__arc passport-stamp__arc--small">
              <textPath href={`#bottom-${id}`} startOffset="50%" textAnchor="middle">
                BOSTON · MASS.
              </textPath>
            </text>
            <line x1="40" y1="70" x2="120" y2="70" />
            <line x1="40" y1="96" x2="120" y2="96" />
            <text x="80" y="88" className="passport-stamp__date">
              {date}
            </text>
          </>
        ) : (
          <>
            <text x="80" y="54" className="passport-stamp__small">
              ADMITTED · BACK OF HOUSE
            </text>
            <text x="80" y="80" className="passport-stamp__name" fontSize={nameSize + 3}>
              {name}
            </text>
            <line x1="34" y1="90" x2="126" y2="90" />
            <text x="80" y="108" className="passport-stamp__date">
              {date}
            </text>
          </>
        )}
      </g>
    </svg>
  );
}

PassportStamp.propTypes = {
  // A stamp from passport.js stampsFrom().
  stamp: PropTypes.shape({
    neighborhood: PropTypes.string.isRequired,
    restaurant: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    ink: PropTypes.string.isRequired,
    shape: PropTypes.oneOf(['circle', 'oval', 'rect', 'octagon']).isRequired,
    tilt: PropTypes.number.isRequired,
  }).isRequired,
  size: PropTypes.number,
  className: PropTypes.string,
};
