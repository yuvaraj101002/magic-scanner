import dotenv from 'dotenv';

dotenv.config();

const SIGN_SECRET = process.env.SIGN_SECRET ?? '';
if (!SIGN_SECRET) {
  // eslint-disable-next-line no-console
  console.warn(
    '[config] SIGN_SECRET is not set — using an INSECURE dev default. ' +
      'Set SIGN_SECRET in .env to a long random string before any real use.',
  );
}

export const config = {
  port: parseInt(process.env.PORT ?? '4000', 10),
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/magic_scanner',
  signSecret: SIGN_SECRET || 'INSECURE_DEV_SECRET_change_me',
  // strip trailing slash so URL building is predictable
  publicBaseUrl: (process.env.PUBLIC_BASE_URL ?? 'http://localhost:8081').replace(/\/+$/, ''),
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
  uploadDir: process.env.UPLOAD_DIR ?? './uploads',
  isProd: process.env.NODE_ENV === 'production',
};

export type AppConfig = typeof config;
