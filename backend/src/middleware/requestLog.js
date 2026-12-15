import { randomUUID } from 'node:crypto';

import { logger } from '../lib/logger.js';

// Gives every API request an id (echoed in X-Request-Id) and logs its status and duration.
export function requestLog(req, res, next) {
  const start = process.hrtime.bigint();
  req.id = req.get('x-request-id') || randomUUID();
  res.set('X-Request-Id', req.id);
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    logger.info('request', {
      requestId: req.id,
      method: req.method,
      path: req.originalUrl.split('?')[0],
      status: res.statusCode,
      ms: Math.round(ms * 10) / 10,
      user: req.user?.id,
    });
  });
  next();
}
