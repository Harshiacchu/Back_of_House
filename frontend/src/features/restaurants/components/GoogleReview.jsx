import { useState } from 'react';

import StarRating from '../../../components/StarRating.jsx';
import { googleReviewShape } from '../googleShapes.js';
import './GoogleReview.css';

const SHORT = 280;

// One Google review, credited to its author as Google's terms require.
export default function GoogleReview({ review }) {
  const [expanded, setExpanded] = useState(false);
  const long = review.text.length > SHORT;
  const text = long && !expanded ? `${review.text.slice(0, SHORT).trimEnd()}…` : review.text;
  const author = review.authorUrl ? (
    <a href={review.authorUrl} target="_blank" rel="noreferrer">
      {review.author}
    </a>
  ) : (
    review.author
  );

  return (
    <article className="google-review">
      <header className="google-review__head">
        {review.authorPhoto ? (
          <img
            className="google-review__avatar"
            src={review.authorPhoto}
            alt=""
            width="36"
            height="36"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="google-review__avatar" aria-hidden="true">
            {review.author.charAt(0)}
          </span>
        )}
        <div className="google-review__who">
          <h3 className="google-review__author">{author}</h3>
          <p className="google-review__meta">
            {review.rating != null && <StarRating rating={review.rating} size="small" />}
            {review.when && <time dateTime={review.publishedAt ?? undefined}>{review.when}</time>}
          </p>
        </div>
      </header>
      <p className="google-review__text">{text}</p>
      {long && (
        <button
          type="button"
          className="google-review__more"
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? 'Show less' : 'Read the whole review'}
        </button>
      )}
    </article>
  );
}

GoogleReview.propTypes = {
  review: googleReviewShape.isRequired,
};
