import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/**
 * Administrator-configurable platform terms, one document per key.
 *
 * These are settings with a change history, never fixed product terms — the
 * value is a default under discussion until an administrator approves it, and
 * `note` is the caveat the UI must show beside it. `approved` stays false for
 * the commercial decisions that are still open.
 */
const platformSettingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    label: { type: String, required: true },
    /** Stored as the display string the UI already renders, e.g. '3–15%'. */
    value: { type: String, required: true },
    note: { type: String, default: '' },
    group: { type: String, default: 'terms', index: true },
    /** False while the decision is open. The UI shows open decisions as defaults. */
    approved: { type: Boolean, default: false },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true },
);

export type PlatformSettingDoc = InferSchemaType<typeof platformSettingSchema>;

export const PlatformSetting: Model<PlatformSettingDoc> =
  (models.PlatformSetting as Model<PlatformSettingDoc>) ||
  model<PlatformSettingDoc>('PlatformSetting', platformSettingSchema);
