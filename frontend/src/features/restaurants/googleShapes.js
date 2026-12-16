import PropTypes from 'prop-types';

// Shape of GET /api/restaurants/:id/google (see backend/src/features/restaurants/google.js).
export const googleReviewShape = PropTypes.shape({
  author: PropTypes.string.isRequired,
  authorUrl: PropTypes.string,
  authorPhoto: PropTypes.string,
  rating: PropTypes.number,
  when: PropTypes.string,
  publishedAt: PropTypes.string,
  text: PropTypes.string.isRequired,
  url: PropTypes.string,
});

export const googleSummaryShape = PropTypes.shape({
  status: PropTypes.oneOf(['ok', 'disabled', 'not_found', 'busy', 'unavailable']).isRequired,
  place: PropTypes.shape({
    name: PropTypes.string,
    rating: PropTypes.number,
    ratingCount: PropTypes.number,
    priceLevel: PropTypes.number,
    priceRange: PropTypes.string,
    mapsUrl: PropTypes.string,
    closed: PropTypes.bool,
    reviews: PropTypes.arrayOf(googleReviewShape).isRequired,
  }),
});

// A Google Maps search link, for when there is no matched place to open directly.
export const mapsSearchUrl = (restaurant) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    [restaurant.name, restaurant.address, 'Boston, MA'].filter(Boolean).join(', '),
  )}`;
