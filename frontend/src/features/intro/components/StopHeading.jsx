import PropTypes from 'prop-types';

import './StopHeading.css';

// The heading of one homepage section, marked as a stop on the tour's route: a pin on the
// route line, "Stop 02 · Decoded", then the title.
export default function StopHeading({ stop, label, id, title, lead }) {
  return (
    <div className="stop-heading">
      <span className="stop-heading__pin" aria-hidden="true" />
      <p className="stop-heading__kicker">
        <span>Stop {String(stop).padStart(2, '0')}</span> · {label}
      </p>
      <h2 id={id} className="stop-heading__title">
        {title}
      </h2>
      {lead && <p className="stop-heading__lead">{lead}</p>}
    </div>
  );
}

StopHeading.propTypes = {
  // Position on the route, after the map (the map is stop 1).
  stop: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
  // Id for the section's aria-labelledby.
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  lead: PropTypes.string,
};
