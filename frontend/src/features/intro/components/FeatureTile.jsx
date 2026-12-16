import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

import './FeatureTile.css';

// One feature as a postcard home: the photo on the front, a note on the back half, a stamp
// in the corner and a Boston postmark across it.
export default function FeatureTile({ image, imageAlt, label, title, text, to, linkLabel, stamp }) {
  return (
    <article className="postcard">
      <img className="postcard__photo" src={image} alt={imageAlt} loading="lazy" />
      <div className="postcard__back">
        <div className="postcard__stamp" aria-hidden="true">
          <span>{stamp}</span>
        </div>
        <span className="postcard__postmark" aria-hidden="true">
          Boston · MA
        </span>
        <p className="postcard__label">{label}</p>
        <h3 className="postcard__title">{title}</h3>
        <p className="postcard__text">{text}</p>
        <Link to={to} className="postcard__link">
          {linkLabel} <span aria-hidden="true">→</span>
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
  // A short word printed on the postage stamp.
  stamp: PropTypes.string.isRequired,
};
