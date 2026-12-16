import PropTypes from 'prop-types';

import { categoryLabel } from '../../../utils/severity.js';
import './SeriousProblems.css';

// The serious violations inspectors wrote up most often in the past year, in plain English.
export default function SeriousProblems({ problems }) {
  return (
    <ol className="serious-problems">
      {problems.map((p) => (
        <li key={p.text} className="serious-problems__item">
          <span className="serious-problems__text">
            {p.text}
            <small>{categoryLabel(p.category)}</small>
          </span>
          <span className="serious-problems__count">
            {p.count.toLocaleString()}
            <small> times</small>
          </span>
        </li>
      ))}
    </ol>
  );
}

SeriousProblems.propTypes = {
  problems: PropTypes.arrayOf(
    PropTypes.shape({
      text: PropTypes.string.isRequired,
      category: PropTypes.string,
      count: PropTypes.number.isRequired,
    }),
  ).isRequired,
};
