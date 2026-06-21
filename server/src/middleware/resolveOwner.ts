import { Request, Response, NextFunction } from 'express';

/**
 * PLACEHOLDER OWNERSHIP — NOT SECURE.
 * Reads the client-generated `X-Owner-Id` header and scopes "my codes" to it.
 * This header is spoofable; it exists only so the app works pre-auth.
 * Before launch, replace this middleware with real JWT/OTP auth — it is the
 * single integration point, so the swap is contained.
 */
export function resolveOwner(req: Request, res: Response, next: NextFunction): void {
  const ownerId = req.header('X-Owner-Id');
  if (!ownerId || !ownerId.trim()) {
    res.status(400).json({ error: 'Missing X-Owner-Id header' });
    return;
  }
  req.ownerId = ownerId.trim();
  next();
}
