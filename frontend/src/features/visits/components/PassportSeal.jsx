import PropTypes from 'prop-types';

import './PassportSeal.css';

// Scalloped edge of a foil seal: 24 bumps around a 100 x 100 box.
const EDGE = (() => {
  const points = [];
  for (let i = 0; i < 48; i += 1) {
    const r = i % 2 ? 44 : 49;
    const a = (i / 48) * Math.PI * 2;
    points.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return points.join(' ');
})();

// One finish per sticker, so the sheet reads as a set.
const FINISHES = {
  'first-review': 'silver',
  explorer: 'navy',
  'clean-plate': 'emerald',
  'brave-palate': 'garnet',
  regular: 'copper',
  critic: 'champagne',
};

// A milestone sticker: an embossed foil seal when earned, a blind (uninked) emboss when not.
export default function PassportSeal({ sticker }) {
  const finish = sticker.earned ? (FINISHES[sticker.key] ?? 'silver') : 'blind';
  return (
    <figure className={`passport-seal passport-seal--${finish}`}>
      <div className="passport-seal__disc">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <polygon points={EDGE} className="passport-seal__edge" />
          <circle cx="50" cy="50" r="38" className="passport-seal__ring" />
          <circle
            cx="50"
            cy="50"
            r="34"
            className="passport-seal__ring passport-seal__ring--thin"
          />
        </svg>
        <span className="passport-seal__title">{sticker.title}</span>
      </div>
      <figcaption className="passport-seal__caption">
        {sticker.earned ? 'Earned' : sticker.hint}
        <span className="visually-hidden">
          {sticker.earned ? `: ${sticker.title}` : ' to earn this sticker'}
        </span>
      </figcaption>
    </figure>
  );
}

PassportSeal.propTypes = {
  sticker: PropTypes.shape({
    key: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    hint: PropTypes.string.isRequired,
    earned: PropTypes.bool.isRequired,
  }).isRequired,
};
