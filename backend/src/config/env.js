import dotenv from 'dotenv';
import path from 'node:path';

// backend/.env, wherever the process is started from. On a host, real env vars win.
dotenv.config({ path: path.resolve(import.meta.dirname, '../../.env'), quiet: true });

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. Copy backend/.env.example to backend/.env.`);
  return value;
}

const optional = (name) => process.env[name] || null;

export const env = Object.freeze({
  isProduction: process.env.NODE_ENV === 'production',
  // Running behind a host's HTTPS proxy. Render sets RENDER=true on every service, so this
  // holds even when NODE_ENV was never set in its dashboard.
  isHosted: process.env.NODE_ENV === 'production' || process.env.RENDER === 'true',
  port: Number(process.env.PORT) || 3000,
  mongoUri: required('MONGODB_URI'),
  dbName: process.env.DB_NAME || 'back_of_house',
  sessionSecret: required('SESSION_SECRET'),
  mail: {
    brevoApiKey: optional('BREVO_API_KEY'),
    from: optional('MAIL_FROM'),
    fromName: process.env.MAIL_FROM_NAME || 'Back of House',
  },
  google: {
    placesApiKey: optional('GOOGLE_PLACES_API_KEY'),
    // Place Details calls allowed per day, so a busy day can never run up a bill.
    dailyLimit: Number(process.env.GOOGLE_PLACES_DAILY_LIMIT) || 300,
  },
});

export const isMailEnabled = Boolean(env.mail.brevoApiKey && env.mail.from);
export const isGoogleEnabled = Boolean(env.google.placesApiKey);
