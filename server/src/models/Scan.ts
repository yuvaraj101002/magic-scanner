import { Schema, model } from 'mongoose';

const scanSchema = new Schema({
  codeId: { type: Schema.Types.ObjectId, ref: 'Code', required: true, index: true },
  scannedAt: { type: Date, default: () => new Date() },
  city: { type: String, default: '' },
  country: { type: String, default: '' },
  deviceType: { type: String, default: '' },
});

export const Scan = model('Scan', scanSchema);
