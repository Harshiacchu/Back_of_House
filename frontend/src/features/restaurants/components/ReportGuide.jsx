import TrajectoryBadge from '../../../components/TrajectoryBadge.jsx';
import { useRememberedOpen } from '../../../hooks/useRememberedOpen.js';
import { SCORE_BANDS, SCORE_NOTE, TREND_NOTE, TRENDS } from '../guide.js';
import ScoreTile from './ScoreTile.jsx';
import './CardGuide.css';

// "How to read this report", on the report itself: the score, the trend, and why a kitchen
// can fail with only minor issues. Shares its look and wording with the Kitchen Reports guide.
export default function ReportGuide() {
  const details = useRememberedOpen('boh:report-guide');
  return (
    <details className="card-guide report-guide" {...details}>
      <summary className="card-guide__summary">
        <h2 className="card-guide__title">How to read this report</h2>
      </summary>

      <div className="card-guide__key">
        <section className="card-guide__part" aria-labelledby="report-guide-score">
          <h3 id="report-guide-score">The score</h3>
          <p className="card-guide__note">{SCORE_NOTE}</p>
          <ul className="card-guide__scores">
            {SCORE_BANDS.map(({ score, text }) => (
              <li key={score}>
                <ScoreTile score={score} size="small" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card-guide__part" aria-labelledby="report-guide-trend">
          <h3 id="report-guide-trend">The trend</h3>
          <p className="card-guide__note">{TREND_NOTE}</p>
          <ul className="card-guide__trends">
            {TRENDS.map(({ trajectory, text }) => (
              <li key={trajectory}>
                <TrajectoryBadge trajectory={trajectory} /> {text}
              </li>
            ))}
          </ul>
        </section>

        <section className="card-guide__part" aria-labelledby="report-guide-result">
          <h3 id="report-guide-result">Pass or fail</h3>
          <p className="card-guide__note">
            The city inspector’s official result for one visit. A kitchen can fail with only minor
            issues, because the result is the inspector’s call while the score weighs how serious
            the problems were.
          </p>
          <p className="card-guide__note">
            One failed inspection is worth checking, but the trend tells you whether it’s a habit.
          </p>
        </section>
      </div>
    </details>
  );
}

// Takes no props.
ReportGuide.propTypes = {};
