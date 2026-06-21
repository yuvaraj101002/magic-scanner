import { Router } from 'express';
import { Types } from 'mongoose';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { Code, CODE_TYPES, CODE_STATUSES, CodeType, CodeDocument } from '../models/Code';
import { Scan } from '../models/Scan';
import { RelayMessage } from '../models/RelayMessage';
import { validatePayload } from '../schemas/payloads';
import { sign } from '../lib/sign';
import { asyncHandler } from '../lib/asyncHandler';
import { config } from '../config';

const router = Router();

function qrUrl(slug: string, sig: string): string {
  return `${config.publicBaseUrl}/q/${slug}?s=${sig}`;
}

/** Owner-facing view of a Code (includes qrUrl; never leaks sig/ownerId raw to other owners). */
function ownerView(doc: CodeDocument) {
  return {
    id: doc._id,
    slug: doc.slug,
    type: doc.type,
    title: doc.title,
    status: doc.status,
    payload: doc.payload,
    scanCount: doc.scanCount,
    lastScannedAt: doc.lastScannedAt,
    createdAt: (doc as unknown as { createdAt: Date }).createdAt,
    updatedAt: (doc as unknown as { updatedAt: Date }).updatedAt,
    qrUrl: qrUrl(doc.slug, doc.sig),
  };
}

const createSchema = z.object({
  type: z.enum(CODE_TYPES),
  title: z.string().min(1).max(120),
  payload: z.unknown(),
});

// POST /codes — create
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { type, title, payload } = createSchema.parse(req.body);
    const validPayload = validatePayload(type as CodeType, payload);
    const slug = nanoid(10);
    const sig = sign(slug);
    const code = await Code.create({ slug, sig, ownerId: req.ownerId, type, title, payload: validPayload });
    res.status(201).json(ownerView(code));
  }),
);

// GET /codes — my codes, newest first
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const codes = await Code.find({ ownerId: req.ownerId }).sort({ createdAt: -1 });
    res.json(codes.map(ownerView));
  }),
);

function ensureId(id: string, res: import('express').Response): boolean {
  if (!Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: 'Invalid id' });
    return false;
  }
  return true;
}

// GET /codes/:id — detail + analytics
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!ensureId(req.params.id, res)) return;
    const code = await Code.findOne({ _id: req.params.id, ownerId: req.ownerId });
    if (!code) return res.status(404).json({ error: 'Not found' });
    const recentScans = await Scan.find({ codeId: code._id }).sort({ scannedAt: -1 }).limit(20);
    res.json({
      ...ownerView(code),
      analytics: {
        scanCount: code.scanCount,
        lastScannedAt: code.lastScannedAt,
        recentScans: recentScans.map((s) => ({
          scannedAt: s.scannedAt,
          city: s.city,
          country: s.country,
          deviceType: s.deviceType,
        })),
      },
    });
  }),
);

const patchSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  status: z.enum(CODE_STATUSES).optional(),
  payload: z.unknown().optional(),
});

// PATCH /codes/:id — edit (dynamic; printed QR never changes)
router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!ensureId(req.params.id, res)) return;
    const code = await Code.findOne({ _id: req.params.id, ownerId: req.ownerId });
    if (!code) return res.status(404).json({ error: 'Not found' });
    const body = patchSchema.parse(req.body);
    if (body.title !== undefined) code.title = body.title;
    if (body.status !== undefined) code.status = body.status;
    if (body.payload !== undefined) code.payload = validatePayload(code.type as CodeType, body.payload);
    await code.save();
    res.json(ownerView(code));
  }),
);

// DELETE /codes/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!ensureId(req.params.id, res)) return;
    const result = await Code.deleteOne({ _id: req.params.id, ownerId: req.ownerId });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Not found' });
    res.status(204).end();
  }),
);

const relaySchema = z.object({ body: z.string().min(1).max(2000) });

// GET /codes/:id/relay — owner reads finder messages
router.get(
  '/:id/relay',
  asyncHandler(async (req, res) => {
    if (!ensureId(req.params.id, res)) return;
    const code = await Code.findOne({ _id: req.params.id, ownerId: req.ownerId });
    if (!code) return res.status(404).json({ error: 'Not found' });
    const messages = await RelayMessage.find({ codeId: code._id }).sort({ createdAt: 1 });
    res.json(messages.map((m) => ({ id: m._id, fromRole: m.fromRole, body: m.body, createdAt: m.createdAt })));
  }),
);

// POST /codes/:id/relay — owner reply
router.post(
  '/:id/relay',
  asyncHandler(async (req, res) => {
    if (!ensureId(req.params.id, res)) return;
    const code = await Code.findOne({ _id: req.params.id, ownerId: req.ownerId });
    if (!code) return res.status(404).json({ error: 'Not found' });
    const { body } = relaySchema.parse(req.body);
    const msg = await RelayMessage.create({ codeId: code._id, fromRole: 'owner', body });
    res.status(201).json({ id: msg._id, fromRole: msg.fromRole, body: msg.body, createdAt: msg.createdAt });
  }),
);

export default router;
