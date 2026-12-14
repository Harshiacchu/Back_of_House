import PropTypes from 'prop-types';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { formatDate } from '../../../utils/format.js';
import { pollShape } from '../pollShapes.js';
import './PollCard.css';

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

// One poll in the list. Only the creator sees Edit and Delete.
export default function PollCard({ poll, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const promptId = useId();
  const confirmRef = useRef(null);
  const deleteRef = useRef(null);
  const toggled = useRef(false);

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
    <article className="poll-card">
      <header className="poll-card__header">
        <span>{poll.isCreator ? 'You asked' : `${poll.creatorName} asked`}</span>
        <span>{formatDate(poll.updatedAt)}</span>
      </header>

      <h2 className="poll-card__title">
        <Link to={`/polls/${poll._id}`}>{poll.title}</Link>
      </h2>

      <ul className="poll-card__candidates">
        {poll.restaurants.map((restaurant) => (
          <li key={restaurant._id}>{restaurant.name}</li>
        ))}
      </ul>

      <p className="poll-card__votes">{plural(poll.totalVotes, 'vote')} so far</p>

      <footer className="poll-card__actions">
        {confirming ? (
          <>
            <span id={promptId}>Delete this poll for everyone?</span>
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
            <Link to={`/polls/${poll._id}`} className="link-more poll-card__open">
              Compare and vote
            </Link>
            {poll.isCreator && (
              <>
                <button type="button" className="btn btn--small btn--ghost" onClick={onEdit}>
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
          </>
        )}
      </footer>
    </article>
  );
}

PollCard.propTypes = {
  poll: pollShape.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
