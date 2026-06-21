import type { CodeType } from '../models/Code';

/**
 * Strip owner-private data before returning a public payload on /q/:slug.
 * Never returns ownerId, sig, or internal flags. Each type returns only
 * the fields a stranger scanning the code is meant to see.
 */
export function sanitizePayload(type: string, payload: unknown): Record<string, unknown> {
  const p = (payload ?? {}) as Record<string, any>;
  switch (type as CodeType) {
    case 'lost_found':
      return { itemName: p.itemName, ownerMessage: p.ownerMessage };

    case 'ice_medical':
      // Meant to be readable by a stranger in an emergency. Expose name + tel link only.
      return {
        fullName: p.fullName,
        bloodGroup: p.bloodGroup,
        allergies: p.allergies ?? [],
        conditions: p.conditions ?? [],
        medications: p.medications ?? [],
        contacts: (p.contacts ?? []).map((c: any) => ({ name: c?.name, phone: c?.phone })),
      };

    case 'time_capsule':
      // Gating (time/geo lock) happens in resolve.ts BEFORE this is called.
      return { mediaType: p.mediaType, text: p.text, mediaUrl: p.mediaUrl };

    case 'memorial':
      return {
        name: p.name,
        bornOn: p.bornOn,
        diedOn: p.diedOn,
        story: p.story,
        photos: p.photos ?? [],
        allowMemories: !!p.allowMemories,
      };

    case 'ar_reveal':
      return { mediaType: p.mediaType, mediaUrl: p.mediaUrl, triggerLabel: p.triggerLabel };

    case 'storage_label':
      return { boxName: p.boxName, location: p.location, items: p.items ?? [] };

    case 'tip_support':
      return { displayName: p.displayName, upiId: p.upiId, message: p.message, goalAmount: p.goalAmount };

    default:
      return {};
  }
}
