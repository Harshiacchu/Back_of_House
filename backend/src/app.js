import compression from 'compression';
import express from 'express';
import path from 'node:path';

import { env } from './config/env.js';
import passport from './config/passport.js';
import { createSessionMiddleware } from './config/session.js';
import { apiNotFound, errorHandler } from './middleware/errorHandler.js';
import { requestLog } from './middleware/requestLog.js';
import api from './routes.js';

const FRONTEND_DIST = path.resolve(import.meta.dirname, '../../frontend/dist');

// Builds the Express app. Call after the database is connected (sessions use it).
export function createApp() {
  const app = express();

  // Behind the host's proxy: read the visitor's real IP (for rate limits) and HTTPS state.
  if (env.isHosted) app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Gzip API responses and the React build at the fastest level: the map data drops from 201 KB
  // to 82 KB for little CPU (docs/ENGINEERING.md). Responses under 1 KB are sent as they are.
  app.use(compression({ threshold: 1024, level: 1 }));

  app.use('/api', requestLog);
  app.use(express.json({ limit: '100kb' }));
  app.use(createSessionMiddleware());
  app.use(passport.initialize());
  app.use(passport.session());

  app.use('/api', api);
  app.use('/api', apiNotFound);

  // Serve the React build; any non-API route falls back to index.html (client-side routing).
  // Built files under /assets have a content hash in their name, so browsers and CDNs may keep
  // them for a year; index.html is always revalidated so a deploy shows up straight away.
  app.use(
    express.static(FRONTEND_DIST, {
      setHeaders(res, filePath) {
        const hashed = filePath.includes(`${path.sep}assets${path.sep}`);
        res.set('Cache-Control', hashed ? 'public, max-age=31536000, immutable' : 'no-cache');
      },
    }),
  );
  app.get('/{*splat}', (_req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
  });

  app.use(errorHandler);
  return app;
}
