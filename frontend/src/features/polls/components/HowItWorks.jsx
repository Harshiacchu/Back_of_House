import PropTypes from 'prop-types';

import './HowItWorks.css';

// Collapsible "How it works" panel: numbered steps, plus an optional line of small print.
export default function HowItWorks({ steps, note }) {
  return (
    <details className="how-it-works" open>
      <summary className="how-it-works__summary">How it works</summary>
      <ol className="how-it-works__steps">
        {steps.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong> {step.text}
          </li>
        ))}
      </ol>
      {note && <p className="how-it-works__note">{note}</p>}
    </details>
  );
}

HowItWorks.propTypes = {
  steps: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      text: PropTypes.string.isRequired,
    }),
  ).isRequired,
  note: PropTypes.string,
};
