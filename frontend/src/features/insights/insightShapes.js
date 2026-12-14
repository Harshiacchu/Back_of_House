import PropTypes from 'prop-types';

// Shapes of GET /api/restaurants/insights (see backend/src/features/restaurants/insights.js).
export const neighborhoodStatShape = PropTypes.shape({
  name: PropTypes.string.isRequired,
  kitchens: PropTypes.number.isRequired,
  avgScore: PropTypes.number.isRequired,
  cleanShare: PropTypes.number.isRequired,
  improvingShare: PropTypes.number.isRequired,
  slippingShare: PropTypes.number.isRequired,
});

export const quarterStatShape = PropTypes.shape({
  label: PropTypes.string.isRequired,
  partial: PropTypes.bool,
  inspections: PropTypes.number.isRequired,
  avgScore: PropTypes.number.isRequired,
  passShare: PropTypes.number.isRequired,
  seriousShare: PropTypes.number.isRequired,
});

export const categoryStatShape = PropTypes.shape({
  category: PropTypes.string.isRequired,
  share: PropTypes.number.isRequired,
  seriousShare: PropTypes.number.isRequired,
});

export const cityStatShape = PropTypes.shape({
  kitchens: PropTypes.number.isRequired,
  inspections: PropTypes.number.isRequired,
  avgScore: PropTypes.number.isRequired,
  cleanShare: PropTypes.number.isRequired,
  seriousShare: PropTypes.number.isRequired,
  trends: PropTypes.shape({
    Improving: PropTypes.number.isRequired,
    Steady: PropTypes.number.isRequired,
    Slipping: PropTypes.number.isRequired,
  }).isRequired,
});

export const formatShare = (n) => `${Math.round(n)}%`;
