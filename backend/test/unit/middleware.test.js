import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createCache } from '../../src/lib/cache.js';
import { rateLimit } from '../../src/middleware/rateLimit.js';
import { decodeCursor, encodeCursor } from '../../src/features/visits/visits.cursor.js';

// Minimal stand-ins for Express's req/res/next.
function call(middleware, ip = '1.2.3.4') {
  const headers = {};
  let error;
  middleware({ ip }, { set: (k, v) => (headers[k] = v) }, (err) => (error = err));
  return { headers, error };
}

describe('rateLimit', () => {
  it('lets requests through up to the limit, then answers 429 with Retry-After', () => {
    const limit = rateLimit({ windowMs: 60_000, max: 2, name: 'tests' });
    assert.equal(call(limit).error, undefined);
    assert.equal(call(limit).headers['RateLimit-Remaining'], '0');
    const third = call(limit);
    assert.equal(third.error.status, 429);
    assert.ok(Number(third.headers['Retry-After']) > 0);
  });

  it('counts each client separately', () => {
    const limit = rateLimit({ windowMs: 60_000, max: 1, name: 'tests' });
    call(limit, 'a');
    assert.equal(call(limit, 'b').error, undefined);
    assert.equal(call(limit, 'a').error.status, 429);
  });
});

describe('createCache', () => {
  it('loads once per key while fresh', async () => {
    const cache = createCache({ ttlMs: 60_000 });
    let loads = 0;
    const load = async () => (loads += 1);
    await cache.get('k', load);
    await cache.get('k', load);
    assert.equal(loads, 1);
    cache.invalidate('k');
    await cache.get('k', load);
    assert.equal(loads, 2);
  });

  it('shares one load between concurrent misses', async () => {
    const cache = createCache({ ttlMs: 60_000 });
    let loads = 0;
    const load = () =>
      new Promise((resolve) => {
        setTimeout(() => resolve((loads += 1)), 5);
      });
    await Promise.all([cache.get('k', load), cache.get('k', load)]);
    assert.equal(loads, 1);
  });

  it('does not keep failed loads', async () => {
    const cache = createCache({ ttlMs: 60_000 });
    await assert.rejects(cache.get('k', () => Promise.reject(new Error('down'))));
    await new Promise((resolve) => {
      setImmediate(resolve);
    });
    assert.equal(await cache.get('k', async () => 'ok'), 'ok');
  });

  it('drops the least recently used entry past the cap', async () => {
    const cache = createCache({ ttlMs: 60_000, maxEntries: 2 });
    cache.get('a', () => 1);
    cache.get('b', () => 2);
    cache.get('a', () => 1);
    cache.get('c', () => 3);
    assert.equal(cache.size, 2);
    assert.equal(
      cache.get('b', () => 'reloaded'),
      'reloaded',
    );
  });
});

describe('visit cursors', () => {
  it('round-trip a date and id', () => {
    const date = new Date('2026-11-03T00:00:00Z');
    const cursor = encodeCursor(date, 'abc');
    assert.deepEqual(
      decodeCursor(cursor, (id) => id),
      { visitDate: date, id: 'abc' },
    );
  });

  it('treat a malformed cursor as "start from the top"', () => {
    assert.equal(
      decodeCursor('garbage', (id) => id),
      null,
    );
    assert.equal(
      decodeCursor('', (id) => id),
      null,
    );
  });
});
