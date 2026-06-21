import { z } from 'zod';

/**
 * Client-side form schemas, mirroring the server's per-type payload schemas
 * (server/src/schemas/payloads.ts) but in Zod v4. Keep these in sync with the
 * server — the server re-validates, so these exist for instant inline UX.
 *
 * One type per phase. lost_found is first.
 */

// lost_found: an item label + an optional note shown to whoever finds it.
export const lostFoundSchema = z.object({
  itemName: z
    .string()
    .trim()
    .min(1, 'Please name the item')
    .max(120, 'Keep it under 120 characters'),
  ownerMessage: z
    .string()
    .trim()
    .max(2000, 'Message is too long (2000 max)'),
});

export type LostFoundValues = z.infer<typeof lostFoundSchema>;
