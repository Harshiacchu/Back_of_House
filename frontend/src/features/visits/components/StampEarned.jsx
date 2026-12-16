import PropTypes from 'prop-types';
import { useEffect } from 'react';

import PassportSeal from './PassportSeal.jsx';
import PassportStamp from './PassportStamp.jsx';
import './StampEarned.css';

const SHOW_MS = 7000;

// Shown after a save earns something: the new stamp thuds onto a passport page.
export default function StampEarned({ earned, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, SHOW_MS);
    return () => clearTimeout(timer);
  }, [earned, onClose]);

  const stamp = earned.stamps[0];
  const names = [
    ...earned.stamps.map((s) => `${s.neighborhood} stamp`),
    ...earned.stickers.map((s) => `${s.title} seal`),
  ];

  return (
    <div className="stamp-earned" role="status">
      <div className="stamp-earned__page">
        {stamp ? (
          <PassportStamp stamp={stamp} size={150} className="stamp-earned__stamp" />
        ) : (
          <div className="stamp-earned__stamp">
            <PassportSeal sticker={earned.stickers[0]} />
          </div>
        )}
      </div>
      <div className="stamp-earned__text">
        <p className="stamp-earned__kicker">Added to your food passport</p>
        <p className="stamp-earned__title">{names.join(' + ')}</p>
        {stamp && <p className="stamp-earned__detail">For your review of {stamp.restaurant}.</p>}
        <a className="stamp-earned__link" href="#passport-title" onClick={onClose}>
          Open passport
        </a>
      </div>
      <button type="button" className="stamp-earned__close" onClick={onClose}>
        <span aria-hidden="true">×</span>
        <span className="visually-hidden">Dismiss</span>
      </button>
    </div>
  );
}

StampEarned.propTypes = {
  // From passport.js newlyEarned(): at least one stamp or sticker.
  earned: PropTypes.shape({
    stamps: PropTypes.arrayOf(PropTypes.object).isRequired,
    stickers: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
};
