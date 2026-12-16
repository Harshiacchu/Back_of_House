import { Router } from 'express';

import { googleSummary } from './google.js';
import { getHeatmap } from './heatmap.js';
import { getInsights } from './insights.js';
import { findReport, listNeighborhoods, search, suggest } from './restaurants.repository.js';
import { TRAJECTORIES } from './scoring/trajectory.js';
import { SORTS } from './search.js';
import { createCache } from '../../lib/cache.js';
import { notFound } from '../../lib/errors.js';
import { toObjectId } from '../../lib/validation.js';

const router = Router();
const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 10;
const SUGGESTIONS = 6;

// Inspection data only changes when the seed runs, so the server keeps recent answers for a few
// minutes: popular reports and autocomplete prefixes skip the database entirely. Restarting the
// server after a seed clears them.
const reports = createCache({ ttlMs: 5 * 60_000, maxEntries: 500 });
const suggestions = createCache({ ttlMs: 5 * 60_000, maxEntries: 1000 });
const searches = createCache({ ttlMs: 60_000, maxEntries: 1000 });

// The map and insights payloads never change within a process, so keep them already encoded
// as JSON instead of re-serialising ~150 KB on every request.
const encoded = createCache({ ttlMs: Infinity, maxEntries: 2 });
const sendEncoded = async (res, key, build) =>
  res.type('json').send(await encoded.get(key, async () => JSON.stringify(await build())));

const asText = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const asPositiveInt = (value, fallback, max = Infinity) => {
  const n = Number.parseInt(value, 10);
  return Number.isInteger(n) && n > 0 ? Math.min(n, max) : fallback;
};

// Inspection data only changes when the seed runs, so browsers may reuse responses for a while.
const cacheFor = (res, seconds) => res.set('Cache-Control', `public, max-age=${seconds}`);

// GET /api/restaurants?q=&neighborhood=&trajectory=&sort=&cursor=&limit=
router.get('/', async (req, res) => {
  const trajectory = asText(req.query.trajectory, 20);
  const sort = asText(req.query.sort, 20);
  const params = {
    q: asText(req.query.q, 80),
    neighborhood: asText(req.query.neighborhood, 60),
    trajectory: TRAJECTORIES.includes(trajectory) ? trajectory : '',
    sort: sort in SORTS ? sort : 'recent',
    cursor: asText(req.query.cursor, 200),
    limit: asPositiveInt(req.query.limit, DEFAULT_LIMIT, MAX_LIMIT),
  };
  const page = await searches.get(JSON.stringify(params), () => search(params));
  cacheFor(res, 60);
  res.json(page);
});

// GET /api/restaurants/suggest?q=&neighborhood=  (autocomplete)
router.get('/suggest', async (req, res) => {
  cacheFor(res, 300);
  const q = asText(req.query.q, 80);
  const neighborhood = asText(req.query.neighborhood, 60);
  const key = `${neighborhood}|${q.toLowerCase()}`;
  res.json({
    suggestions: await suggestions.get(key, () => suggest(q, SUGGESTIONS, neighborhood)),
  });
});

// GET /api/restaurants/heatmap  (Kitchen Weather map data, built once per process)
router.get('/heatmap', async (_req, res) => {
  cacheFor(res, 3600);
  await sendEncoded(res, 'heatmap', getHeatmap);
});

// GET /api/restaurants/insights  (Boston at a glance, built once per process)
router.get('/insights', async (_req, res) => {
  cacheFor(res, 3600);
  await sendEncoded(res, 'insights', getInsights);
});

// GET /api/restaurants/neighborhoods
router.get('/neighborhoods', async (_req, res) => {
  cacheFor(res, 3600);
  res.json({ neighborhoods: await listNeighborhoods() });
});

// GET /api/restaurants/:id  (kitchen report)
router.get('/:id', async (req, res) => {
  const id = toObjectId(req.params.id, 'Restaurant');
  const report = await reports.get(String(id), () => findReport(id));
  if (!report) throw notFound('Restaurant');
  cacheFor(res, 300);
  res.json(report);
});

// GET /api/restaurants/:id/google  (Google rating and reviews; never cached, per Google's terms)
router.get('/:id/google', async (req, res) => {
  const summary = await googleSummary(toObjectId(req.params.id, 'Restaurant'));
  if (!summary) throw notFound('Restaurant');
  res.set('Cache-Control', 'no-store');
  res.json(summary);
});

export default router;
