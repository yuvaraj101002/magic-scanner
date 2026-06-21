import { Schema, model } from 'mongoose';

// In-app text relay only. NEVER store raw phone numbers or emails.
const relaySchema = new Schema({
  codeId: { type: Schema.Types.ObjectId, ref: 'Code', required: true, index: true },
  fromRole: { type: String, enum: ['finder', 'owner'], required: true },
  body: { type: String, required: true },
  createdAt: { type: Date, default: () => new Date() },
});

export const RelayMessage = model('RelayMessage', relaySchema);
