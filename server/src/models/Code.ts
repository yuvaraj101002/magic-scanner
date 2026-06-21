import { Schema, model, InferSchemaType, HydratedDocument } from 'mongoose';

export const CODE_TYPES = [
  'lost_found',
  'ice_medical',
  'time_capsule',
  'memorial',
  'ar_reveal',
  'storage_label',
  'tip_support',
] as const;
export type CodeType = (typeof CODE_TYPES)[number];

export const CODE_STATUSES = ['active', 'paused', 'revoked'] as const;
export type CodeStatus = (typeof CODE_STATUSES)[number];

const codeSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    sig: { type: String, required: true },
    ownerId: { type: String, required: true, index: true }, // from X-Owner-Id (placeholder auth)
    type: { type: String, enum: CODE_TYPES, required: true, index: true },
    title: { type: String, required: true },
    status: { type: String, enum: CODE_STATUSES, default: 'active' },
    payload: { type: Schema.Types.Mixed, default: {} }, // validated per-type before save
    scanCount: { type: Number, default: 0 },
    lastScannedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type CodeType_ = InferSchemaType<typeof codeSchema>;
export type CodeDocument = HydratedDocument<CodeType_>;
export const Code = model('Code', codeSchema);
