import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseRegister, parseVerify } from '../../src/features/auth/auth.validation.js';
import { nameFilter, toSearchTokens } from '../../src/features/restaurants/search.js';
import { parseVisitInput } from '../../src/features/visits/visits.validation.js';

const RESTAURANT = '64b7f0c2a1b2c3d4e5f60718';
const validVisit = { restaurantId: RESTAURANT, visitDate: '2026-11-03', rating: 4 };

// Runs fn, expects a 400 ValidationError, and returns its per-field messages.
function fieldErrors(fn) {
  try {
    fn();
  } catch (err) {
    assert.equal(err.status, 400);
    return err.details ?? {};
  }
  return assert.fail('expected a validation error');
}

describe('parseVisitInput', () => {
  it('accepts a valid visit and trims text', () => {
    const visit = parseVisitInput({ ...validVisit, dish: '  dumplings ', notes: ' great ' });
    assert.equal(visit.dish, 'dumplings');
    assert.equal(visit.notes, 'great');
    assert.equal(visit.visitDate.toISOString(), '2026-11-03T00:00:00.000Z');
  });

  it('rejects a bad restaurant id, an impossible date and an out-of-range rating', () => {
    const errors = fieldErrors(() =>
      parseVisitInput({ restaurantId: 'nope', visitDate: '2026-02-30', rating: 9 }),
    );
    assert.deepEqual(Object.keys(errors).sort(), ['rating', 'restaurantId', 'visitDate']);
  });

  it('rejects a visit in the future', () => {
    const errors = fieldErrors(() => parseVisitInput({ ...validVisit, visitDate: '2999-01-01' }));
    assert.ok(errors.visitDate);
  });

  it('rejects notes over 1000 characters', () => {
    const errors = fieldErrors(() => parseVisitInput({ ...validVisit, notes: 'x'.repeat(1001) }));
    assert.ok(errors.notes);
  });

  it('rejects a body that is not an object', () => {
    assert.throws(() => parseVisitInput(null), { status: 400 });
  });
});

describe('auth validation', () => {
  it('requires a name, an email and an 8+ character password', () => {
    const errors = fieldErrors(() =>
      parseRegister({ displayName: ' ', email: 'not-an-email', password: 'short' }),
    );
    assert.deepEqual(Object.keys(errors).sort(), ['displayName', 'email', 'password']);
  });

  it('only accepts a 6-digit code', () => {
    assert.ok(fieldErrors(() => parseVerify({ email: 'a@b.co', code: '12345' })).code);
    assert.deepEqual(parseVerify({ email: 'a@b.co', code: '123456' }), {
      email: 'a@b.co',
      code: '123456',
    });
  });
});

describe('restaurant search tokens', () => {
  it('splits names into lowercase words without accents or apostrophes', () => {
    assert.deepEqual(toSearchTokens("Joe's Café & Bar"), ['joes', 'cafe', 'bar']);
  });

  it('builds prefix filters, and escapes regex characters', () => {
    const filter = nameFilter('fen noo');
    assert.equal(filter.searchTokens.$all.length, 2);
    assert.ok(filter.searchTokens.$all[0].test('fenway'));
    assert.deepEqual(nameFilter('   '), {});
    assert.doesNotThrow(() => nameFilter('a.*+?(b'));
  });
});
