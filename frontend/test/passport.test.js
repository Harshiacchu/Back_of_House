import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { newlyEarned, passportFrom, stampsFrom } from '../src/features/visits/passport.js';

let nextId = 0;
function visit({ hood, date = '2026-01-01', notes = 'Lovely', score = 10, restaurant }) {
  nextId += 1;
  return {
    _id: `v${nextId}`,
    visitDate: `${date}T00:00:00.000Z`,
    notes,
    restaurant: { _id: restaurant ?? `r-${hood}`, name: `${hood} place`, neighborhood: hood },
    inspectionAtVisit: score === null ? null : { severityScore: score },
  };
}
const earnedKeys = (passport) => passport.stickers.filter((s) => s.earned).map((s) => s.key);

describe('food passport', () => {
  it('stamps each neighborhood once, from the first review there', () => {
    const stamps = stampsFrom([
      visit({ hood: 'North End', date: '2026-03-01' }),
      visit({ hood: 'North End', date: '2026-01-01' }),
      visit({ hood: 'Chinatown' }),
    ]);
    assert.equal(stamps.length, 2);
    const northEnd = stamps.find((s) => s.neighborhood === 'North End');
    assert.equal(northEnd.date.slice(0, 10), '2026-01-01');
    assert.equal(northEnd.reviews, 2);
  });

  it('only counts visits with written notes as reviews', () => {
    const passport = passportFrom([visit({ hood: 'Fenway', notes: '   ' })]);
    assert.equal(passport.reviews, 0);
    assert.equal(passport.stamps.length, 0);
    assert.deepEqual(earnedKeys(passport), []);
  });

  it('gives a neighborhood the same ink and tilt every time', () => {
    const [a] = stampsFrom([visit({ hood: 'Back Bay' })]);
    const [b] = stampsFrom([visit({ hood: 'Back Bay', date: '2025-05-05' })]);
    assert.equal(a.ink, b.ink);
    assert.equal(a.tilt, b.tilt);
    assert.ok(a.tilt >= -11 && a.tilt <= 11);
  });

  it('awards milestone seals', () => {
    const hoods = ['A', 'B', 'C', 'D', 'E'];
    const passport = passportFrom([
      ...hoods.map((hood) => visit({ hood, score: 0 })),
      visit({ hood: 'F', score: 70 }),
      ...[1, 2, 3].map(() => visit({ hood: 'G', restaurant: 'same' })),
    ]);
    assert.deepEqual(earnedKeys(passport).sort(), [
      'brave-palate',
      'clean-plate',
      'explorer',
      'first-review',
      'regular',
    ]);
  });

  it('reports only what a save newly earned', () => {
    const before = passportFrom([visit({ hood: 'North End' })]);
    const after = passportFrom([visit({ hood: 'North End' }), visit({ hood: 'South End' })]);
    const gained = newlyEarned(before, after);
    assert.deepEqual(
      gained.stamps.map((s) => s.neighborhood),
      ['South End'],
    );
    assert.deepEqual(gained.stickers, []);

    const first = newlyEarned(passportFrom([]), before);
    assert.deepEqual(
      first.stickers.map((s) => s.key),
      ['first-review'],
    );
  });
});
