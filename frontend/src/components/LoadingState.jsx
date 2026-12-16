import PropTypes from 'prop-types';

import './LoadingState.css';

const PLANE =
  'M0 -14 L2.5 -5 L13 2 L13 5 L2.5 1.5 L2 9 L6 12 L6 14 L0 12.5 L-6 14 L-6 12 L-2 9 L-2.5 1.5 L-13 5 L-13 2 L-2.5 -5 Z';

// While something loads, the flyover's plane crosses a dotted route between two pins, under a
// departures-board "Now boarding" line. The label is the live status screen readers announce.
export default function LoadingState({ label = 'Loading…' }) {
  return (
    <output className="loading-state">
      <span className="loading-state__route" aria-hidden="true">
        <span className="loading-state__pin" />
        <span className="loading-state__track">
          <svg className="loading-state__plane" viewBox="-15 -15 30 30">
            <path d={PLANE} transform="rotate(90)" />
          </svg>
        </span>
        <span className="loading-state__pin loading-state__pin--to" />
      </span>
      <span className="loading-state__board">
        <span className="loading-state__kicker" aria-hidden="true">
          Now boarding
        </span>
        <span className="loading-state__label">{label}</span>
      </span>
    </output>
  );
}

LoadingState.propTypes = {
  label: PropTypes.string,
};
