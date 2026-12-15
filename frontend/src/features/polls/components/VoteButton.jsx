import PropTypes from 'prop-types';

import './VoteButton.css';

// Vote for a candidate. Pressed when it's one of the user's picks; pressing it again takes the
// vote back.
export default function VoteButton({ restaurantName, isMyVote, disabled, onVote }) {
  return (
    <button
      type="button"
      className={`btn vote-button ${isMyVote ? 'vote-button--chosen' : 'btn--secondary'}`}
      aria-pressed={isMyVote}
      disabled={disabled}
      onClick={onVote}
    >
      {/* The restaurant name is read out but not shown, so the visible label stays short. */}
      {isMyVote ? (
        <>
          <span aria-hidden="true">✓</span> Your pick
          <span className="visually-hidden">: {restaurantName}</span>
        </>
      ) : (
        <>
          Vote for this<span className="visually-hidden">: {restaurantName}</span>
        </>
      )}
    </button>
  );
}

VoteButton.propTypes = {
  restaurantName: PropTypes.string.isRequired,
  isMyVote: PropTypes.bool.isRequired,
  disabled: PropTypes.bool,
  onVote: PropTypes.func.isRequired,
};
