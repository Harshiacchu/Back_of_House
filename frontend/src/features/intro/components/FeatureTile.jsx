import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

import './FeatureTile.css';

// One feature as a destination on the route: its photo raised on a pin, like the dishes over
// each neighborhood on the map, with the stem dropping to a stop on the line below.
export default function FeatureTile({ image, imageAlt, label, title, text, to, linkLabel }) {
  return (
    <article className="feature-tile">
      <div className="feature-tile__pin">
        <img className="feature-tile__image" src={image} alt={imageAlt} loading="lazy" />
        <span className="feature-tile__stem" aria-hidden="true" />
        <span className="feature-tile__stop" aria-hidden="true" />
      </div>
      <div className="feature-tile__body">
        <p className="eyebrow">{label}</p>
        <h3 className="feature-tile__title">{title}</h3>
        <p className="feature-tile__text">{text}</p>
        <Link to={to} className="link-more feature-tile__link">
          {linkLabel}
        </Link>
      </div>
    </article>
  );
}

FeatureTile.propTypes = {
  image: PropTypes.string.isRequired,
  imageAlt: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  to: PropTypes.string.isRequired,
  linkLabel: PropTypes.string.isRequired,
};
