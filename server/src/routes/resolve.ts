import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { Code } from '../models/Code';
import { Scan } from '../models/Scan';
import { RelayMessage } from '../models/RelayMessage';
import { verifySig } from '../lib/sign';
import { lookupGeo, clientIp } from '../lib/geo';
import { sanitizePayload } from '../lib/sanitize';
import { asyncHandler } from '../lib/asyncHandler';

const router = Router();

// Tighter limit specifically for relay posts.
const relayLimiter = rateLimit({ windowMs: 60_000, limit: 10, standardHeaders: true, legacyHeaders: false });

/** Meters between two lat/lng points (haversine). */
function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// GET /q/:slug?s=:sig&lat=&lng=&dt=  — public scan resolve
router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const { slug } = req.params;
    const sig = typeof req.query.s === 'string' ? req.query.s : '';

    const code = await Code.findOne({ slug });
    // Bad/missing sig OR unknown slug -> identical 404 (don't leak existence).
    if (!code || !verifySig(slug, sig)) {
      return res.status(404).json({ error: 'Not found' });
    }

    // Paused/revoked: friendly minimal payload, no media.
    if (code.status !== 'active') {
      return res.json({ status: code.status, type: code.type, title: code.title });
    }

    // time_capsule gating happens BEFORE any media leaves the server.
    if (code.type === 'time_capsule') {
      const p = (code.payload ?? {}) as Record<string, any>;
      if (p.unlockAt && new Date(p.unlockAt).getTime() > Date.now()) {
        return res.json({ locked: true, type: code.type, title: code.title, unlockAt: p.unlockAt });
      }
      if (p.unlockGeo) {
        const lat = parseFloat(String(req.query.lat));
        const lng = parseFloat(String(req.query.lng));
        const missing = Number.isNaN(lat) || Number.isNaN(lng);
        if (missing || haversine(lat, lng, p.unlockGeo.lat, p.unlockGeo.lng) > p.unlockGeo.radiusM) {
          return res.json({ locked: true, geo: true, type: code.type, title: code.title });
        }
      }
    }

    // Count the scan + coarse geo (don't fail the response if logging hiccups).
    const { city, country } = lookupGeo(clientIp(req));
    code.scanCount += 1;
    code.lastScannedAt = new Date();
    await code.save();
    await Scan.create({
      codeId: code._id,
      city,
      country,
      deviceType: typeof req.query.dt === 'string' ? req.query.dt : '',
    });

    res.json({
      status: code.status,
      type: code.type,
      title: code.title,
      payload: sanitizePayload(code.type, code.payload),
    });
  }),
);

const relaySchema = z.object({ body: z.string().min(1).max(2000) });

// POST /q/:slug/relay  — finder sends a message (lost_found, memorial only)
router.post(
  '/:slug/relay',
  relayLimiter,
  asyncHandler(async (req, res) => {
    const { slug } = req.params;
    const sig =
      (typeof req.query.s === 'string' && req.query.s) ||
      (typeof req.body?.sig === 'string' && req.body.sig) ||
      '';

    const code = await Code.findOne({ slug });
    if (!code || !verifySig(slug, sig)) return res.status(404).json({ error: 'Not found' });
    if (!['lost_found', 'memorial'].includes(code.type)) {
      return res.status(400).json({ error: 'Relay is not available for this code type' });
    }
    const { body } = relaySchema.parse(req.body);
    const msg = await RelayMessage.create({ codeId: code._id, fromRole: 'finder', body });
    res.status(201).json({ ok: true, id: msg._id, createdAt: msg.createdAt });
  }),
);

export default router;
