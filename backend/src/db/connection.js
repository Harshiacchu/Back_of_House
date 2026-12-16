import { MongoClient } from 'mongodb';

import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';

let client;
let db;

// One shared client for the whole process. The driver keeps a pool of connections and every
// request borrows one, so there is no connect cost per request.
const CLIENT_OPTIONS = {
  maxPoolSize: 20,
  minPoolSize: 2,
  maxIdleTimeMS: 60_000,
  serverSelectionTimeoutMS: 10_000,
  retryWrites: true,
  retryReads: true,
};
const CONNECT_ATTEMPTS = 5;

const wait = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

// Retries with backoff, so a slow Atlas cold start or a network blip doesn't stop the server.
// Attempts run one after another on purpose (each waits for the last), hence the loop awaits.
/* eslint-disable no-await-in-loop */
export async function connectDb() {
  if (db) return db;
  for (let attempt = 1; ; attempt += 1) {
    try {
      client = new MongoClient(env.mongoUri, CLIENT_OPTIONS);
      await client.connect();
      db = client.db(env.dbName);
      return db;
    } catch (err) {
      await client?.close().catch(() => {});
      if (attempt >= CONNECT_ATTEMPTS) throw err;
      const delay = 500 * 2 ** attempt;
      logger.warn('database connect failed, retrying', {
        attempt,
        delayMs: delay,
        error: err.message,
      });
      await wait(delay);
    }
  }
}
/* eslint-enable no-await-in-loop */

export function getDb() {
  if (!db) throw new Error('Database not connected. Call connectDb() first.');
  return db;
}

export function getClient() {
  if (!client) throw new Error('Database not connected. Call connectDb() first.');
  return client;
}

// True when the database answers a ping; used by the health check.
export async function pingDb() {
  try {
    await getDb().command({ ping: 1 });
    return true;
  } catch {
    return false;
  }
}

export async function closeDb() {
  if (client) await client.close();
  client = undefined;
  db = undefined;
}
