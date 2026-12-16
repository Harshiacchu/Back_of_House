import { Router } from 'express';

import authRouter from './features/auth/auth.routes.js';
import restaurantsRouter from './features/restaurants/restaurants.routes.js';
import visitsRouter from './features/visits/visits.routes.js';
import pollsRouter from './features/polls/polls.routes.js';
import spotsRouter from './features/spots/spots.routes.js';
import { env } from './config/env.js';
import { pingDb } from './db/connection.js';
import { rateLimit } from './middleware/rateLimit.js';
import { requireAuth } from './middleware/requireAuth.js';

// Mounts every feature under /api. Public routes first, then private ones.
const api = Router();

// Every API caller gets a generous budget; sign-in and sign-up get a tight one (guessing codes
// or passwords), and so do the Google reviews, which cost money per call.
// (The general budget is production-only, so local load tests measure the server, not the limit.)
if (env.isProduction) api.use(rateLimit({ windowMs: 60_000, max: 300, name: 'requests' }));
const authLimit = rateLimit({ windowMs: 15 * 60_000, max: 20, name: 'sign-in attempts' });
for (const path of ['/auth/login', '/auth/register', '/auth/verify', '/auth/resend']) {
  api.post(path, authLimit);
}
api.get(
  '/restaurants/:id/google',
  rateLimit({ windowMs: 60_000, max: 30, name: 'review lookups' }),
);

// Health check for the host and uptime monitors: is the process up, and can it reach the database?
api.get('/health', async (_req, res) => {
  const database = await pingDb();
  res.set('Cache-Control', 'no-store');
  res.status(database ? 200 : 503).json({
    ok: database,
    database,
    uptimeSeconds: Math.round(process.uptime()),
  });
});

// Public
api.use('/auth', authRouter);
api.use('/restaurants', restaurantsRouter);

// Private (logged-in users only)
api.use('/visits', requireAuth, visitsRouter);
api.use('/polls', requireAuth, pollsRouter);
api.use('/spots', requireAuth, spotsRouter);

export default api;
