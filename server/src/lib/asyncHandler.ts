import { RequestHandler } from 'express';

/** Wrap an async route so rejected promises reach the central error handler. */
export const asyncHandler =
  (fn: RequestHandler): RequestHandler =>
  (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);
