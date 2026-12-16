import Reveal from '../../../components/Reveal.jsx';
import SeverityCard from './SeverityCard.jsx';
import StopHeading from './StopHeading.jsx';
import TrajectoryCard from './TrajectoryCard.jsx';
import './InsightSection.css';

export default function InsightSection() {
  return (
    <section className="insight" aria-labelledby="insight-title">
      <StopHeading
        stop={3}
        label="The score"
        id="insight-title"
        title="A pass can hide a mouse."
        lead="Pass or fail tells you almost nothing. We score what the inspector actually found, and show you which way the kitchen is going."
      />
      <div className="insight__grid">
        <Reveal>
          <SeverityCard />
        </Reveal>
        <Reveal delay={140}>
          <TrajectoryCard />
        </Reveal>
      </div>
    </section>
  );
}

// Takes no props.
InsightSection.propTypes = {};
