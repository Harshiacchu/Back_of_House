import PropTypes from 'prop-types';

import { categoryLabel } from '../../../utils/severity.js';
import { categoryStatShape, formatShare } from '../insightShapes.js';
import './ProblemBreakdown.css';

// What inspectors cite most: the share of inspections with each kind of problem, split into
// inspections where it was serious and where it was not.
export default function ProblemBreakdown({ categories, inspections }) {
  const max = Math.max(...categories.map((c) => c.share), 1);
  return (
    <div className="problem-breakdown">
      <ul className="problem-breakdown__legend">
        <li>
          <span
            className="problem-breakdown__swatch problem-breakdown__swatch--serious"
            aria-hidden="true"
          />
          Cited as serious
        </li>
        <li>
          <span className="problem-breakdown__swatch" aria-hidden="true" />
          Minor or moderate
        </li>
      </ul>
      <ul className="problem-breakdown__list">
        {categories.map((c) => {
          const serious = Math.min(c.seriousShare, c.share);
          return (
            <li key={c.category} className="problem-breakdown__row">
              <span className="problem-breakdown__name">{categoryLabel(c.category)}</span>
              <span className="problem-breakdown__track">
                <span
                  className="problem-breakdown__bar"
                  aria-hidden="true"
                  style={{ width: `${(c.share / max) * 100}%` }}
                >
                  {serious > 0 && (
                    <span
                      className="problem-breakdown__serious"
                      style={{ flexBasis: `${(serious / c.share) * 100}%` }}
                    />
                  )}
                  <span className="problem-breakdown__rest" />
                </span>
                <span className="problem-breakdown__value">
                  {formatShare(c.share)}
                  <span className="visually-hidden">
                    {' '}
                    of inspections, serious in {formatShare(serious)}
                  </span>
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="problem-breakdown__note">
        Share of the {inspections.toLocaleString()} inspections in the past year that cited each
        kind of problem. One inspection can cite several.
      </p>
    </div>
  );
}

ProblemBreakdown.propTypes = {
  categories: PropTypes.arrayOf(categoryStatShape).isRequired,
  inspections: PropTypes.number.isRequired,
};
