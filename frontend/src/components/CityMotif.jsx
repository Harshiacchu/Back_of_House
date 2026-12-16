import PropTypes from 'prop-types';
import { memo } from 'react';

import { MAP_HEIGHT, MAP_WIDTH, NEIGHBORHOOD_SHAPES } from '../features/intro/bostonMap.js';
import './CityMotif.css';

// Centre of each neighborhood's outline, read once from its path.
const CENTRES = Object.fromEntries(
  NEIGHBORHOOD_SHAPES.map(({ name, d }) => {
    const nums = d.match(/-?\d+(\.\d+)?/g).map(Number);
    const xs = nums.filter((_, i) => i % 2 === 0);
    const ys = nums.filter((_, i) => i % 2 === 1);
    return [
      name,
      [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2],
    ];
  }),
);

// The flyover's opening legs, from the harbour to the south-west.
const ROUTE_STOPS = ['North End', 'Back Bay', 'Fenway/Kenmore', 'Jamaica Plain', 'Roslindale'];
const ROUTE = ROUTE_STOPS.map((name, i) => {
  const [x, y] = CENTRES[name];
  return `${i ? 'L' : 'M'}${x.toFixed(0)} ${y.toFixed(0)}`;
}).join(' ');

const PLANE =
  'M0 -14 L2.5 -5 L13 2 L13 5 L2.5 1.5 L2 9 L6 12 L6 14 L0 12.5 L-6 14 L-6 12 L-2 9 L-2.5 1.5 L-13 5 L-13 2 L-2.5 -5 Z';

// Boston's neighborhoods in hairline, with the flyover's route drawn across them and its
// plane flying it: the mark that ties every page back to the map on the homepage. Decorative.
function CityMotif({ focus = '', className = '' }) {
  const shape = focus
    ? NEIGHBORHOOD_SHAPES.find((s) => s.name === focus || s.hoods.includes(focus))
    : null;
  const lit = shape ? CENTRES[shape.name] : null;
  return (
    <svg
      className={`city-motif ${className}`.trim()}
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      aria-hidden="true"
      focusable="false"
    >
      <g className="city-motif__land">
        {NEIGHBORHOOD_SHAPES.map(({ name, d }, i) => (
          <path
            key={name}
            d={d}
            pathLength="1"
            className={
              name === focus ? 'city-motif__hood city-motif__hood--on' : 'city-motif__hood'
            }
            style={{ animationDelay: `${i * 35}ms` }}
          />
        ))}
      </g>
      <path className="city-motif__route" d={ROUTE} />
      {ROUTE_STOPS.map((name) => (
        <circle
          key={name}
          className="city-motif__stop"
          cx={CENTRES[name][0]}
          cy={CENTRES[name][1]}
          r="7"
        />
      ))}
      {lit && <circle className="city-motif__pin" cx={lit[0]} cy={lit[1]} r="12" />}
      <path className="city-motif__plane" d={PLANE} style={{ offsetPath: `path('${ROUTE}')` }} />
    </svg>
  );
}

CityMotif.propTypes = {
  // A neighborhood to light up: a map shape's name, or a neighborhood name from the data.
  focus: PropTypes.string,
  className: PropTypes.string,
};

export default memo(CityMotif);
