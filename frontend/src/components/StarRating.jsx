import PropTypes from 'prop-types';

import './StarRating.css';

// Five stars filled to the rating (fractions included), read out as "4.5 out of 5 stars".
export default function StarRating({ rating, size = 'medium' }) {
  const fill = `${Math.max(0, Math.min(5, rating)) * 20}%`;
  return (
    <span
      className={`star-rating star-rating--${size}`}
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      <span className="star-rating__off" aria-hidden="true">
        ★★★★★
      </span>
      <span className="star-rating__on" aria-hidden="true" style={{ width: fill }}>
        ★★★★★
      </span>
    </span>
  );
}

StarRating.propTypes = {
  rating: PropTypes.number.isRequired,
  size: PropTypes.oneOf(['small', 'medium', 'large']),
};
