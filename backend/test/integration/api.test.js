// End-to-end API tests: the real Express app and a real MongoDB, through HTTP.
// They use their own database (back_of_house_test), seed a few fixtures and empty it at the
// end, so they never touch the app's data. Skipped when no MONGODB_URI is configured.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const hasEnvFile = existsSync(path.resolve(import.meta.dirname, '../../.env'));
const enabled = Boolean(process.env.MONGODB_URI) || hasEnvFile;

process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'back_of_house_test';
process.env.SESSION_SECRET ||= 'test-secret';

describe('API', { skip: !enabled && 'no MONGODB_URI configured' }, () => {
  let server;
  let base;
  let db;
  let closeDb;
  const restaurantIds = [];

  // Atlas users often may not drop databases, so empty every collection instead.
  async function emptyTestDb() {
    const collections = await db.listCollections({}, { nameOnly: true }).toArray();
    await Promise.all(collections.map(({ name }) => db.collection(name).deleteMany({})));
  }

  // fetch with a cookie jar of one session.
  function client() {
    let cookie = '';
    return async (method, url, body) => {
      const res = await fetch(`${base}${url}`, {
        method,
        headers: {
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...(cookie ? { Cookie: cookie } : {}),
        },
        body: typeof body === 'string' || body === undefined ? body : JSON.stringify(body),
      });
      const setCookie = res.headers.get('set-cookie');
      if (setCookie) cookie = setCookie.split(';')[0];
      const text = await res.text();
      return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
    };
  }

  async function signedInAs(email) {
    const bcrypt = (await import('bcryptjs')).default;
    const { createUser } = await import('../../src/features/auth/users.repository.js');
    await createUser({
      email,
      displayName: email.split('@')[0],
      passwordHash: await bcrypt.hash('correct horse', 4),
      emailVerified: true,
    });
    const call = client();
    const login = await call('POST', '/api/auth/login', { email, password: 'correct horse' });
    assert.equal(login.status, 200);
    return call;
  }

  before(async () => {
    const connection = await import('../../src/db/connection.js');
    const { ensureIndexes } = await import('../../src/db/indexes.js');
    const { createApp } = await import('../../src/app.js');
    const { toSearchTokens } = await import('../../src/features/restaurants/search.js');
    closeDb = connection.closeDb;
    db = await connection.connectDb();
    await emptyTestDb();
    await ensureIndexes();

    const names = [
      'Fenway Noodle House',
      'North End Cannoli',
      'Chinatown Dumpling',
      'Seaport Oyster',
    ];
    const { insertedIds } = await db.collection('restaurants').insertMany(
      names.map((name, i) => ({
        licenseNo: `L${i}`,
        name,
        searchTokens: toSearchTokens(name),
        address: `${i} Test St`,
        zip: '02115',
        neighborhood: i % 2 ? 'North End' : 'Fenway',
        location: { type: 'Point', coordinates: [-71.06 - i / 100, 42.35] },
        summary: {
          severityScore: i * 10,
          trajectory: 'Steady',
          lastInspectionDate: new Date(Date.UTC(2026, 0, 10 + i)),
          lastResult: 'Pass',
          inspectionCount: 1,
          recentScores: [i * 10],
        },
      })),
    );
    restaurantIds.push(...Object.values(insertedIds));
    await db.collection('inspections').insertMany(
      restaurantIds.map((restaurantId, i) => ({
        restaurantId,
        date: new Date(Date.UTC(2026, 0, 10 + i)),
        result: 'Pass',
        violations: [],
        severityScore: i * 10,
      })),
    );

    server = createApp().listen(0);
    await new Promise((resolve) => {
      server.on('listening', resolve);
    });
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => {
        server.close(resolve);
      });
    }
    if (db) await emptyTestDb();
    await closeDb?.();
  });

  it('reports health, including the database', async () => {
    const res = await client()('GET', '/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.database, true);
    assert.ok(res.headers.get('x-request-id'));
  });

  it('pages through restaurants with a cursor, never repeating one', async () => {
    const call = client();
    const first = await call('GET', '/api/restaurants?limit=2&sort=name');
    assert.equal(first.status, 200);
    assert.equal(first.body.items.length, 2);
    assert.ok(first.body.nextCursor);
    const second = await call(
      'GET',
      `/api/restaurants?limit=2&sort=name&cursor=${first.body.nextCursor}`,
    );
    const ids = [...first.body.items, ...second.body.items].map((r) => r._id);
    assert.equal(new Set(ids).size, 4);
    assert.match(first.headers.get('cache-control'), /max-age/);
  });

  it('filters by neighborhood and by name prefix', async () => {
    const call = client();
    const hood = await call('GET', '/api/restaurants?neighborhood=North%20End');
    assert.ok(hood.body.items.every((r) => r.neighborhood === 'North End'));
    const search = await call('GET', '/api/restaurants?q=fen%20noo');
    assert.deepEqual(
      search.body.items.map((r) => r.name),
      ['Fenway Noodle House'],
    );
  });

  it('caps the page size', async () => {
    const res = await client()('GET', '/api/restaurants?limit=100000');
    assert.equal(res.status, 200);
    assert.ok(res.body.items.length <= 50);
  });

  it('answers 404 for a malformed or unknown restaurant id, and 400 for a bad cursor', async () => {
    const call = client();
    assert.equal((await call('GET', '/api/restaurants/not-an-id')).status, 404);
    assert.equal((await call('GET', '/api/restaurants/64b7f0c2a1b2c3d4e5f60718')).status, 404);
    assert.equal((await call('GET', '/api/restaurants?cursor=garbage')).status, 400);
  });

  it('returns a kitchen report with its inspections', async () => {
    const res = await client()('GET', `/api/restaurants/${restaurantIds[0]}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.restaurant?.name ?? res.body.name, 'Fenway Noodle House');
  });

  it('rejects invalid JSON and invalid sign-ups with 400', async () => {
    const call = client();
    const broken = await call('POST', '/api/auth/register', '{"email":');
    assert.equal(broken.status, 400);
    const invalid = await call('POST', '/api/auth/register', { email: 'x' });
    assert.equal(invalid.status, 400);
    assert.ok(invalid.body.details.email);
  });

  it('keeps the Visit Log private', async () => {
    const res = await client()('GET', '/api/visits');
    assert.equal(res.status, 401);
  });

  it('creates, pages, updates and deletes visits, scoped to their owner', async () => {
    const alice = await signedInAs('alice@example.com');
    const bob = await signedInAs('bob@example.com');

    const created = [];
    for (const [i, restaurantId] of restaurantIds.slice(0, 3).entries()) {
      // eslint-disable-next-line no-await-in-loop
      const res = await alice('POST', '/api/visits', {
        restaurantId: String(restaurantId),
        visitDate: `2026-02-0${i + 1}`,
        rating: 4,
        notes: 'Great',
      });
      assert.equal(res.status, 201);
      assert.ok(res.body.visit.inspectionAtVisit, 'joins the inspection before the visit');
      created.push(res.body.visit);
    }

    const page1 = await alice('GET', '/api/visits?limit=2');
    assert.equal(page1.body.items.length, 2);
    assert.equal(page1.body.items[0].visitDate.slice(0, 10), '2026-02-03', 'newest first');
    const page2 = await alice('GET', `/api/visits?limit=2&cursor=${page1.body.nextCursor}`);
    assert.equal(page2.body.items.length, 1);
    assert.equal(page2.body.nextCursor, null);

    const invalid = await alice('POST', '/api/visits', { restaurantId: 'x', rating: 0 });
    assert.equal(invalid.status, 400);

    const [first] = created;
    assert.equal((await bob('GET', `/api/visits/${first._id}`)).status, 404, 'other users');
    assert.equal((await bob('DELETE', `/api/visits/${first._id}`)).status, 404);

    const updated = await alice('PUT', `/api/visits/${first._id}`, {
      restaurantId: String(restaurantIds[0]),
      visitDate: '2026-02-01',
      rating: 2,
      notes: 'Changed my mind',
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.visit.rating, 2);

    assert.equal((await alice('DELETE', `/api/visits/${first._id}`)).status, 204);
    assert.equal((await alice('GET', `/api/visits/${first._id}`)).status, 404);
  });

  it('limits repeated sign-in attempts', async () => {
    const call = client();
    let last;
    for (let i = 0; i < 25; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      last = await call('POST', '/api/auth/login', { email: 'nobody@example.com', password: 'x' });
    }
    assert.equal(last.status, 429);
    assert.ok(last.headers.get('retry-after'));
  });
});
