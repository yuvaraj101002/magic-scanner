import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

/**
 * Short-circuit DB-backed routes with a fast, clear 503 when MongoDB isn't
 * connected — instead of letting Mongoose buffer the op and time out slowly.
 */
export function requireDb(_req: Request, res: Response, next: NextFunction): void {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({ error: 'Database unavailable. Start MongoDB and try again.' });
    return;
  }
  next();
}
