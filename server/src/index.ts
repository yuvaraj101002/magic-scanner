import './types';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { config } from './config';
import { connectDb } from './db';
import { resolveOwner } from './middleware/resolveOwner';
import { requireDb } from './middleware/requireDb';
import { errorHandler, notFound } from './middleware/errorHandler';
import codesRouter from './routes/codes';
import resolveRouter from './routes/resolve';
import uploadsRouter from './routes/uploads';

const app = express();

// 'loopback' keeps express-rate-limit happy (no permissive-trust-proxy warning)
// while still resolving the client IP correctly in local dev.
app.set('trust proxy', 'loopback');

app.use(helmet());
app.use(
  cors({
    origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(',').map((o) => o.trim()),
  }),
);
app.use(express.json({ limit: '1mb' }));

// --- Health (no DB dependency) ---
app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'magic-scanner-api', time: new Date().toISOString() });
});

// --- Static uploads (GET) ---
app.use('/uploads', express.static(path.resolve(config.uploadDir)));
// --- Upload endpoint (POST) ---
app.use('/uploads', uploadsRouter);

// --- Public scan-resolve routes (rate limited hard) ---
const publicLimiter = rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: true, legacyHeaders: false });
app.use('/q', publicLimiter, requireDb, resolveRouter);

// --- Owner routes (require X-Owner-Id placeholder) ---
app.use('/codes', resolveOwner, requireDb, codesRouter);

// --- 404 + error handling (must be last) ---
app.use(notFound);
app.use(errorHandler);

function main(): void {
  // Fire-and-forget: never blocks the HTTP server from starting.
  void connectDb();
  app.listen(config.port, () => {
    console.log(`[server] Magic Scanner API on http://localhost:${config.port}`);
    console.log(`[server] Health:  http://localhost:${config.port}/health`);
    console.log(`[server] CORS origin: ${config.corsOrigin}`);
  });
}

main();
