import geoip from 'geoip-lite';
import type { Request } from 'express';

/** Best-effort client IP (handles x-forwarded-for and IPv4-mapped IPv6). */
export function clientIp(req: Request): string | undefined {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length) return xff.split(',')[0].trim();
  return req.socket?.remoteAddress ?? undefined;
}

/** Coarse city/country from IP. Private/loopback IPs return empty (expected in dev). */
export function lookupGeo(ip?: string): { city: string; country: string } {
  const empty = { city: '', country: '' };
  if (!ip) return empty;
  const clean = ip.replace(/^::ffff:/, '');
  const geo = geoip.lookup(clean);
  if (!geo) return empty;
  return { city: geo.city || '', country: geo.country || '' };
}
