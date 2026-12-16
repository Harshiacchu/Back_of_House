import PropTypes from 'prop-types';

import LoadingState from '../../../components/LoadingState.jsx';
import StarRating from '../../../components/StarRating.jsx';
import { googleVerdict } from '../googleVerdict.js';
import { googleSummaryShape, mapsSearchUrl } from '../googleShapes.js';
import GoogleReview from './GoogleReview.jsx';
import './GoogleReviews.css';

const UNMATCHED = {
  not_found: 'We couldn’t match this kitchen to a place on Google.',
  busy: 'Google reviews are resting for today. They’ll be back tomorrow.',
  unavailable: 'Google reviews couldn’t be loaded right now.',
};

// "What diners say": the Google rating and recent reviews, set against the inspection record,
// so one page answers both "is the food good?" and "is the kitchen clean?".
export default function GoogleReviews({ restaurant, google, loading }) {
  const place = google?.status === 'ok' ? google.place : null;
  const verdict = place && googleVerdict(place.rating, restaurant.summary?.severityScore ?? 0);
  const price =
    place &&
    [place.priceLevel ? '$'.repeat(place.priceLevel) : null, place.priceRange]
      .filter(Boolean)
      .join(' · ');

  return (
    <section
      className="restaurant-detail__section google-reviews"
      aria-labelledby="google-title"
      aria-busy={loading}
    >
      <div className="restaurant-detail__section-head">
        <h2 id="google-title">What diners say</h2>
        <p>Ratings and recent reviews from Google, next to what the inspectors found.</p>
      </div>

      {loading && (
        <div className="google-reviews__loading">
          <LoadingState label="Fetching Google reviews…" />
        </div>
      )}

      {!loading && !place && (
        <p className="google-reviews__note">
          {UNMATCHED[google?.status] ?? UNMATCHED.unavailable}{' '}
          <a href={mapsSearchUrl(restaurant)} target="_blank" rel="noreferrer">
            Search for it on Google Maps
          </a>
          .
        </p>
      )}

      {place && (
        <>
          <div className="google-reviews__summary">
            {place.rating != null ? (
              <div className="google-reviews__score">
                <span className="google-reviews__number">{place.rating.toFixed(1)}</span>
                <span className="google-reviews__stars">
                  <StarRating rating={place.rating} size="large" />
                  <span>{place.ratingCount.toLocaleString()} reviews on Google</span>
                </span>
              </div>
            ) : (
              <p className="google-reviews__note">No Google rating yet.</p>
            )}
            <dl className="google-reviews__facts">
              {price && (
                <div>
                  <dt>Price</dt>
                  <dd>{price}</dd>
                </div>
              )}
              {place.closed && (
                <div>
                  <dt>Status</dt>
                  <dd>Closed permanently, says Google</dd>
                </div>
              )}
            </dl>
            {place.mapsUrl && (
              <a
                className="btn btn--secondary google-reviews__maps"
                href={place.mapsUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open in Google Maps
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            )}
          </div>

          {verdict && (
            <p className={`google-reviews__verdict google-reviews__verdict--${verdict.tone}`}>
              <strong>Two sides of the story.</strong> {verdict.text}
            </p>
          )}

          {place.reviews.length > 0 && (
            <ul className="google-reviews__list">
              {place.reviews.map((review) => (
                <li key={`${review.author}-${review.publishedAt}`}>
                  <GoogleReview review={review} />
                </li>
              ))}
            </ul>
          )}

          <p className="google-reviews__credit">
            Rating and reviews from <span className="google-reviews__brand">Google Maps</span>
            {place.name && place.name !== restaurant.name && <>, listed there as “{place.name}”</>}.
            They’re public opinions and aren’t checked by Back of House.
          </p>
        </>
      )}
    </section>
  );
}

GoogleReviews.propTypes = {
  restaurant: PropTypes.shape({
    name: PropTypes.string.isRequired,
    address: PropTypes.string,
    summary: PropTypes.shape({ severityScore: PropTypes.number }),
  }).isRequired,
  google: googleSummaryShape,
  loading: PropTypes.bool,
};
