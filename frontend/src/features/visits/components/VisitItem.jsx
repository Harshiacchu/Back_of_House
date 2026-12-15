import PropTypes from 'prop-types';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import SeverityBadge from '../../../components/SeverityBadge.jsx';
import { formatDate } from '../../../utils/format.js';
import { visitShape } from '../../../utils/propShapes.js';
import './VisitItem.css';

// One visit: the meal, and what the kitchen looked like that day.
export default function VisitItem({ visit, highlighted = false, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const promptId = useId();
  const confirmRef = useRef(null);
  const deleteRef = useRef(null);
  const toggled = useRef(false);
  const inspection = visit.inspectionAtVisit;

  // Keep keyboard focus on the swapped-in buttons instead of dropping it to the page.
  useEffect(() => {
    if (!toggled.current) return;
    (confirming ? confirmRef : deleteRef).current?.focus();
  }, [confirming]);

  function toggleConfirm(next) {
    toggled.current = true;
    setConfirming(next);
  }

  return (
    <article className={highlighted ? 'visit-item visit-item--highlighted' : 'visit-item'}>
      <header className="visit-item__header">
        <span className="visit-item__date">{formatDate(visit.visitDate)}</span>
        {visit.rating != null && (
          <span className="visit-item__rating" aria-label={`${visit.rating} out of 5 stars`}>
            {'★'.repeat(visit.rating)}
            <span className="visit-item__rating-off">{'★'.repeat(5 - visit.rating)}</span>
          </span>
        )}
      </header>

      <h3 className="visit-item__name">
        <Link to={`/restaurants/${visit.restaurant._id}`}>{visit.restaurant.name}</Link>
      </h3>
      {visit.dish && <p className="visit-item__dish">{visit.dish}</p>}
      {visit.notes && <p className="visit-item__notes">{visit.notes}</p>}

      <div className="visit-item__kitchen">
        <span className="eyebrow">Kitchen that day</span>
        {inspection ? (
          <p>
            Last inspected {formatDate(inspection.date)}: <strong>{inspection.result}</strong>{' '}
            <SeverityBadge score={inspection.severityScore} />
          </p>
        ) : (
          <p>No inspection on record before this visit.</p>
        )}
      </div>

      <footer className="visit-item__actions">
        {confirming ? (
          <>
            <span id={promptId}>Delete this visit?</span>
            <button
              ref={confirmRef}
              type="button"
              className="btn btn--small btn--danger"
              aria-describedby={promptId}
              onClick={onDelete}
            >
              Yes, delete
            </button>
            <button
              type="button"
              className="btn btn--small btn--ghost"
              onClick={() => toggleConfirm(false)}
            >
              Keep
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn btn--small btn--ghost"
              data-edit-visit
              onClick={onEdit}
            >
              Edit
            </button>
            <button
              ref={deleteRef}
              type="button"
              className="btn btn--small btn--ghost"
              onClick={() => toggleConfirm(true)}
            >
              Delete
            </button>
          </>
        )}
      </footer>
    </article>
  );
}

VisitItem.propTypes = {
  visit: visitShape.isRequired,
  highlighted: PropTypes.bool,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
