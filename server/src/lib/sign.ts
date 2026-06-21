import crypto from 'crypto';
import { config } from '../config';

/** sign(slug) = base64url(HMAC_SHA256(SIGN_SECRET, slug)).slice(0,16) */
export function sign(slug: string): string {
  return crypto.createHmac('sha256', config.signSecret).update(slug).digest('base64url').slice(0, 16);
}

/** Constant-time compare; false on any mismatch/missing sig (never leaks slug existence). */
export function verifySig(slug: string, sig: string | undefined | null): boolean {
  if (!sig) return false;
  const expected = sign(slug);
  const a = Buffer.from(expected);
  const b = Buffer.from(sig);
  if (a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
