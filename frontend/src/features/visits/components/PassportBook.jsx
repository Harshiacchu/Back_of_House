import PropTypes from 'prop-types';

import PassportSeal from './PassportSeal.jsx';
import PassportStamp from './PassportStamp.jsx';
import './PassportBook.css';

const EMPTY_SLOTS = 3; // faint "next stamp goes here" boxes after the earned ones

// The open passport: neighborhood stamps on the left page, milestone stickers on the right.
export default function PassportBook({ passport }) {
  const { stamps, stickers, reviews } = passport;
  const earnedStickers = stickers.filter((s) => s.earned).length;

  return (
    <section className="passport" aria-labelledby="passport-title">
      <div className="passport__spread">
        <div className="passport__page passport__page--left">
          <header className="passport__header">
            <p className="passport__kicker">Food passport · Boston</p>
            <h2 id="passport-title" className="passport__title">
              Entries
            </h2>
            <p className="passport__count">
              {stamps.length} {stamps.length === 1 ? 'neighborhood' : 'neighborhoods'} stamped ·{' '}
              {reviews} {reviews === 1 ? 'review' : 'reviews'}
            </p>
          </header>
          <ul className="passport__stamps">
            {stamps.map((stamp) => (
              <li key={stamp.key} className="passport__stamp">
                <PassportStamp stamp={stamp} />
              </li>
            ))}
            {Array.from({ length: Math.max(EMPTY_SLOTS, 6 - stamps.length) }, (_, i) => (
              <li key={`empty-${i}`} className="passport__slot" aria-hidden="true" />
            ))}
          </ul>
          <p className="passport__how">
            Write a review when you log a visit to stamp that neighborhood.
          </p>
        </div>

        <div className="passport__page passport__page--right">
          <header className="passport__header">
            <p className="passport__kicker">Holder · You</p>
            <h2 className="passport__title">Seals</h2>
            <p className="passport__count">
              {earnedStickers} of {stickers.length} earned
            </p>
          </header>
          <ul className="passport__seals">
            {stickers.map((sticker) => (
              <li key={sticker.key}>
                <PassportSeal sticker={sticker} />
              </li>
            ))}
          </ul>
          <p className="passport__mrz" aria-hidden="true">
            P&lt;BOS&lt;&lt;BACK&lt;OF&lt;HOUSE&lt;&lt;FOOD&lt;PASSPORT&lt;&lt;&lt;&lt;&lt;&lt;
          </p>
        </div>
      </div>
    </section>
  );
}

PassportBook.propTypes = {
  // From passport.js passportFrom().
  passport: PropTypes.shape({
    reviews: PropTypes.number.isRequired,
    stamps: PropTypes.arrayOf(PropTypes.object).isRequired,
    stickers: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
};
