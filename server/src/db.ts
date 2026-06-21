import mongoose from 'mongoose';
import { config } from './config';

mongoose.set('strictQuery', true);
// Fail DB ops fast (instead of the default 10s) when not connected — clearer dev UX.
mongoose.set('bufferTimeoutMS', 5000);

let everConnected = false;

/**
 * Connect to MongoDB. Never throws: if the DB is unreachable we log a clear
 * message and keep retrying in the background so the HTTP server (and /health)
 * stay up. Data routes return 503 (via requireDb) until a connection is
 * established, then auto-recover.
 */
export async function connectDb(): Promise<void> {
  mongoose.connection.on('connected', () => {
    everConnected = true;
    console.log('[db] MongoDB connected');
  });
  mongoose.connection.on('disconnected', () => {
    // Only log a real drop after we'd actually connected — avoids noise during retries.
    if (everConnected) console.warn('[db] MongoDB disconnected — will retry');
  });
  await connectWithRetry(true);
}

async function connectWithRetry(first: boolean): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
  } catch (err: unknown) {
    if (first) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`\n[db] Could not connect to MongoDB at ${config.mongoUri}`);
      console.error(`[db] ${msg}`);
      console.error('[db] Server keeps running so /health works; data routes return 503 until Mongo is reachable.');
      console.error('[db] It will auto-connect once Mongo is up (Windows service: `net start MongoDB`, or `mongod`, or Docker).\n');
    }
    // Tear down the failed client so the next attempt starts from a clean state.
    try {
      await mongoose.disconnect();
    } catch {
      /* ignore */
    }
    setTimeout(() => void connectWithRetry(false), 5000);
  }
}
