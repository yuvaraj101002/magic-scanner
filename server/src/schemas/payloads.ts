import { z } from 'zod';
import type { CodeType } from '../models/Code';

// mediaUrl / photoUrl accept relative paths too (e.g. /uploads/x.png), so not .url().
const lost_found = z
  .object({
    itemName: z.string().min(1),
    ownerMessage: z.string().max(2000).optional(),
  })
  .strict();

const contact = z.object({ name: z.string().min(1), phone: z.string().min(1) }).strict();
const ice_medical = z
  .object({
    fullName: z.string().min(1),
    bloodGroup: z.string().optional(),
    allergies: z.array(z.string()).default([]),
    conditions: z.array(z.string()).default([]),
    medications: z.array(z.string()).default([]),
    contacts: z.array(contact).default([]),
  })
  .strict();

const time_capsule = z
  .object({
    mediaType: z.enum(['text', 'image', 'video']),
    text: z.string().optional(),
    mediaUrl: z.string().optional(),
    unlockAt: z.string().datetime().optional(),
    unlockGeo: z
      .object({ lat: z.number(), lng: z.number(), radiusM: z.number().positive() })
      .strict()
      .optional(),
  })
  .strict();

const memorial = z
  .object({
    name: z.string().min(1),
    bornOn: z.string().optional(),
    diedOn: z.string().optional(),
    story: z.string().max(10000).optional(),
    photos: z.array(z.string()).default([]),
    allowMemories: z.boolean().default(false),
  })
  .strict();

const ar_reveal = z
  .object({
    mediaType: z.enum(['video', 'image']),
    mediaUrl: z.string().min(1),
    triggerLabel: z.string().optional(),
  })
  .strict();

const storage_label = z
  .object({
    boxName: z.string().min(1),
    location: z.string().optional(),
    items: z.array(z.object({ label: z.string().min(1), photoUrl: z.string().optional() }).strict()).default([]),
  })
  .strict();

const tip_support = z
  .object({
    displayName: z.string().min(1),
    upiId: z.string().min(1),
    message: z.string().max(2000).optional(),
    goalAmount: z.number().positive().optional(),
  })
  .strict();

export const payloadSchemas: Record<CodeType, z.ZodTypeAny> = {
  lost_found,
  ice_medical,
  time_capsule,
  memorial,
  ar_reveal,
  storage_label,
  tip_support,
};

/** Validate (and coerce defaults for) a payload against its type. Throws ZodError on failure. */
export function validatePayload(type: CodeType, payload: unknown): Record<string, unknown> {
  const schema = payloadSchemas[type];
  if (!schema) throw new Error(`Unknown code type: ${type}`);
  return schema.parse(payload) as Record<string, unknown>;
}
