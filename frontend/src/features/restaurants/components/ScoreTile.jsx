import PropTypes from 'prop-types';

import { severityLevel, shortSeverityLabel } from '../../../utils/severity.js';
import './ScoreTile.css';

// The coloured score square: the number out of 100, and Clean / Minor / Concerns / Serious
// under it. The "/100" keeps the number from reading like a decimal or a temperature.
export default function ScoreTile({ score, size = 'medium' }) {
  return (
    <span className={`score-tile score-tile--${size} score-tile--level-${severityLevel(score)}`}>
      <span className="visually-hidden">Severity score </span>
      <span className="score-tile__number">
        <strong>{score}</strong>
        <span className="score-tile__unit" aria-hidden="true">
          /100
        </span>
        <span className="visually-hidden"> out of 100, </span>
      </span>
      <span className="score-tile__label">{shortSeverityLabel(score)}</span>
    </span>
  );
}

ScoreTile.propTypes = {
  score: PropTypes.number.isRequired,
  size: PropTypes.oneOf(['small', 'medium', 'large']),
};
