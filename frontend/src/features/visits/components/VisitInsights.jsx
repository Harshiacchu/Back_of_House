import PropTypes from 'prop-types';
import { useCallback } from 'react';
import { Link } from 'react-router-dom';

import { getInsights } from '../../../api/restaurants.js';
import TrajectoryBadge from '../../../components/TrajectoryBadge.jsx';
import { useFetch } from '../../../hooks/useFetch.js';
import { formatDate } from '../../../utils/format.js';
import { visitShape } from '../../../utils/propShapes.js';
import './VisitInsights.css';

const SERIOUS_FROM = 50; // matches utils/severity.js
const TOP_HOODS = 3;

// Places from the log whose kitchens look worse today (named so it never clashes with the taste map's "Worth a second look" corner): now Slipping, or serious issues now.
function needsALook(visits) {
  const seen = new Map();
  for (const visit of visits) {
    const { restaurant } = visit;
    const now = restaurant.summary ?? {};
    const flagged = now.trajectory === 'Slipping' || (now.severityScore ?? 0) >= SERIOUS_FROM;
    if (flagged && !seen.has(restaurant._id)) seen.set(restaurant._id, { restaurant, visit });
  }
  return [...seen.values()];
}

function topNeighborhoods(visits) {
  const counts = new Map();
  for (const v of visits) {
    const hood = v.restaurant.neighborhood;
    if (hood) counts.set(hood, (counts.get(hood) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, TOP_HOODS);
}

// Personal analytics for the Visit Log: kitchens worth a second look, how clean your picks are
// compared with Boston, and where you eat most.
export default function VisitInsights({ visits }) {
  const loader = useCallback((signal) => getInsights(signal), []);
  const { data: city } = useFetch(loader);
  const flagged = needsALook(visits);
  const scored = visits.filter((v) => v.inspectionAtVisit);
  const yourAverage = scored.length
    ? Math.round(
        (scored.reduce((s, v) => s + v.inspectionAtVisit.severityScore, 0) / scored.length) * 10,
      ) / 10
    : null;
  const cityAverage = city?.city.avgScore ?? null;
  const hoods = topNeighborhoods(visits);
  const most = hoods[0]?.[1] ?? 1;

  return (
    <section className="visit-insights" aria-labelledby="visit-insights-title">
      <h2 id="visit-insights-title" className="visually-hidden">
        Your dining insights
      </h2>

      <div className="visit-insights__card visit-insights__card--watch">
        <h3>Keep an eye on</h3>
        {flagged.length === 0 ? (
          <p className="visit-insights__quiet">
            Every kitchen you’ve logged is holding steady or getting cleaner.
          </p>
        ) : (
          <>
            <p className="visit-insights__quiet">
              {flagged.length === 1
                ? 'A place you’ve eaten at looks'
                : 'Places you’ve eaten at look'}{' '}
              worse in the kitchen since.
            </p>
            <ul className="visit-insights__watch">
              {flagged.map(({ restaurant, visit }) => (
                <li key={restaurant._id}>
                  <Link to={`/restaurants/${restaurant._id}`}>{restaurant.name}</Link>
                  <span className="visit-insights__why">
                    {restaurant.summary?.trajectory && (
                      <TrajectoryBadge trajectory={restaurant.summary.trajectory} />
                    )}
                    <span>you ate there {formatDate(visit.visitDate)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="visit-insights__card">
        <h3>Your kitchens vs Boston</h3>
        {yourAverage === null ? (
          <p className="visit-insights__quiet">
            Log a visit to a place with an inspection on record to compare.
          </p>
        ) : (
          <>
            <dl className="visit-insights__compare">
              <div>
                <dt>Your average</dt>
                <dd>{yourAverage}</dd>
              </div>
              <div>
                <dt>Boston average</dt>
                <dd>{cityAverage ?? '…'}</dd>
              </div>
            </dl>
            {cityAverage !== null && (
              <p className="visit-insights__quiet">
                {yourAverage <= cityAverage
                  ? 'You pick cleaner kitchens than most diners in Boston.'
                  : 'Your picks had more kitchen issues than the Boston average on the days you went.'}{' '}
                Lower is cleaner.
              </p>
            )}
          </>
        )}
      </div>

      {hoods.length > 0 && (
        <div className="visit-insights__card">
          <h3>Where you eat most</h3>
          <ul className="visit-insights__hoods">
            {hoods.map(([hood, n]) => (
              <li key={hood}>
                <span className="visit-insights__hood-name">{hood}</span>
                <span className="visit-insights__hood-track" aria-hidden="true">
                  <span style={{ width: `${(n / most) * 100}%` }} />
                </span>
                <span className="visit-insights__hood-count">
                  {n}
                  <span className="visually-hidden"> {n === 1 ? 'visit' : 'visits'}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

VisitInsights.propTypes = {
  visits: PropTypes.arrayOf(visitShape).isRequired,
};
