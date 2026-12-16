import TrajectoryBadge from '../../../components/TrajectoryBadge.jsx';
import { useRememberedOpen } from '../../../hooks/useRememberedOpen.js';
import { SCORE_BANDS, SCORE_NOTE, TREND_NOTE, TRENDS } from '../guide.js';
import InspectionStrip from './InspectionStrip.jsx';
import ScoreTile from './ScoreTile.jsx';
import './CardGuide.css';

const EXAMPLE_HISTORY = [4, 0, 58, 12, 6, 32, 2, 0];

// "How to read these cards": what the colours, bars and arrows on each result mean.
// Open on a first visit; after that it stays the way the user left it.
export default function CardGuide() {
  const details = useRememberedOpen('boh:card-guide');
  return (
    <details className="card-guide" {...details}>
      <summary className="card-guide__summary">
        <h2 className="card-guide__title">How to read these cards</h2>
      </summary>

      <ol className="card-guide__steps">
        <li>
          <strong>Find a place.</strong> Type a name, or pick a neighborhood on the map below.
        </li>
        <li>
          <strong>Narrow it down.</strong> Pick a trend under Trajectory: Improving means the
          kitchen is getting cleaner. You can also sort by cleanest.
        </li>
        <li>
          <strong>Open a card</strong> for the full report: every inspection, decoded.
        </li>
      </ol>

      <div className="card-guide__key">
        <section className="card-guide__part" aria-labelledby="guide-score">
          <h3 id="guide-score">The score</h3>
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

        <section className="card-guide__part" aria-labelledby="guide-bars">
          <h3 id="guide-bars">The bars</h3>
          <p className="card-guide__note">
            One bar per inspection, oldest on the left. Taller and redder means more problems were
            found that day.
          </p>
          <div className="card-guide__example">
            <InspectionStrip scores={EXAMPLE_HISTORY} />
          </div>
        </section>

        <section className="card-guide__part" aria-labelledby="guide-trend">
          <h3 id="guide-trend">The trend</h3>
          <p className="card-guide__note">{TREND_NOTE}</p>
          <ul className="card-guide__trends">
            {TRENDS.map(({ trajectory, text }) => (
              <li key={trajectory}>
                <TrajectoryBadge trajectory={trajectory} /> {text}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </details>
  );
}

// Takes no props.
CardGuide.propTypes = {};
