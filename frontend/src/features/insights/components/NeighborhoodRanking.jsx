import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { formatShare, neighborhoodStatShape } from '../insightShapes.js';
import './NeighborhoodRanking.css';

const ORDERS = [
  { key: 'cleanest', label: 'Cleanest first' },
  { key: 'concerns', label: 'Most concerns first' },
];

// Neighborhoods ranked by their kitchens' average severity score, against the city average.
// Each row opens Kitchen Reports filtered to that neighborhood.
export default function NeighborhoodRanking({ neighborhoods, cityAverage }) {
  const [order, setOrder] = useState('cleanest');
  const rows = order === 'cleanest' ? neighborhoods : [...neighborhoods].reverse();
  const max = Math.max(cityAverage, ...neighborhoods.map((n) => n.avgScore));
  const at = (score) => `${(score / max) * 100}%`;

  return (
    <div className="hood-ranking" data-tour="insights-ranking">
      <div className="hood-ranking__controls">
        <div className="hood-ranking__toggle" role="group" aria-label="Order">
          {ORDERS.map((o) => (
            <button
              key={o.key}
              type="button"
              aria-pressed={order === o.key}
              onClick={() => setOrder(o.key)}
            >
              {o.label}
            </button>
          ))}
        </div>
        <ul className="hood-ranking__legend">
          <li>
            <span className="hood-ranking__swatch" aria-hidden="true" /> Cleaner than average
          </li>
          <li>
            <span className="hood-ranking__swatch hood-ranking__swatch--worse" aria-hidden="true" />{' '}
            More concerns than average
          </li>
          <li>
            <span className="hood-ranking__swatch hood-ranking__swatch--line" aria-hidden="true" />{' '}
            Boston average ({cityAverage})
          </li>
        </ul>
      </div>

      <ol className="hood-ranking__list" style={{ '--avg': at(cityAverage) }}>
        {rows.map((hood) => {
          const worse = hood.avgScore > cityAverage;
          return (
            <li key={hood.name}>
              <Link
                to={`/restaurants?neighborhood=${encodeURIComponent(hood.name)}`}
                className="hood-ranking__row"
              >
                <span className="hood-ranking__name">
                  {hood.name}
                  <small>
                    {hood.kitchens} kitchens · {formatShare(hood.cleanShare)} minor only
                  </small>
                </span>
                <span className="hood-ranking__track">
                  <span
                    className={`hood-ranking__bar${worse ? ' hood-ranking__bar--worse' : ''}`}
                    style={{ width: at(hood.avgScore) }}
                  />
                  <span className="hood-ranking__value">
                    <span className="visually-hidden">Average score </span>
                    {hood.avgScore}
                    <span className="visually-hidden">
                      {worse ? ', more concerns than' : ', cleaner than'} the Boston average
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="hood-ranking__note">
        Average severity score of each neighborhood’s kitchens: lower is cleaner. Neighborhoods with
        fewer than 30 kitchens are left out.
      </p>
    </div>
  );
}

NeighborhoodRanking.propTypes = {
  neighborhoods: PropTypes.arrayOf(neighborhoodStatShape).isRequired,
  cityAverage: PropTypes.number.isRequired,
};
