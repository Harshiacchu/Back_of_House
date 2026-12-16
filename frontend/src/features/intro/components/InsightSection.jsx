import Reveal from '../../../components/Reveal.jsx';
import BoardingPass from './BoardingPass.jsx';
import StopHeading from './StopHeading.jsx';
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
      <Reveal>
        <BoardingPass />
      </Reveal>
    </section>
  );
}

// Takes no props.
InsightSection.propTypes = {};
