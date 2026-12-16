import { tooManyRequests } from '../lib/errors.js';

// A small fixed-window rate limiter kept in memory, keyed by client IP. One web instance is
// enough for this app; with several instances the counts would move to a shared store.
export function rateLimit({ windowMs, max, name }) {
  const hits = new Map();

  // Forget old windows now and then, so the map can't grow without limit.
  const sweep = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
  }, windowMs);
  sweep.unref();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip;
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    res.set('RateLimit-Limit', String(max));
    res.set('RateLimit-Remaining', String(Math.max(0, max - entry.count)));
    if (entry.count > max) {
      res.set('Retry-After', String(retryAfter));
      return next(tooManyRequests(name, retryAfter));
    }
    return next();
  };
}
