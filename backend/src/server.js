import { env } from './config/env.js';
import { closeDb, connectDb } from './db/connection.js';
import { ensureIndexes } from './db/indexes.js';
import { createApp } from './app.js';
import { logger } from './lib/logger.js';

try {
  await connectDb();
  await ensureIndexes();
  const server = createApp().listen(env.port, () => {
    logger.info('server started', { url: `http://localhost:${env.port}` });
  });

  // On a deploy or restart, finish requests in flight, then close the database pool.
  const shutdown = (signal) => {
    logger.info('shutting down', { signal });
    server.close(async () => {
      await closeDb();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
  process.on('unhandledRejection', (err) =>
    logger.error('unhandled rejection', { error: String(err) }),
  );
} catch (err) {
  logger.error('failed to start', { error: err.message });
  process.exit(1);
}
