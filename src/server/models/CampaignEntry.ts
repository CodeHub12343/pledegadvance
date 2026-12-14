import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/**
 * Campaign-level money movements: capital going out to a creator, collections
 * coming back in, and service fees.
 *
 * These are deliberately not `Transaction` records. That collection holds one
 * entry per movement on one investor's position, and every investor figure in
 * the application is summed from it. A deployment is a single payment to a
 * creator and a collection is a single receipt from one — neither belongs to
 * an investor, and writing them there with an invented investor would corrupt
 * every portfolio total that reads it.
 *
 * The two ledgers meet on the administration transactions screen, which shows
 * the union of both, and in a distribution run, which turns one collection
 * here into per-investor entries there.
 *
 * Append-only, like the other ledger: a mistake is corrected by a reversing
 * entry, never by editing what was written.
 */
export const CAMPAIGN_ENTRY_KINDS = ['Deployment', 'Collection', 'Service fee'] as const;

/**
 * Which way the money moves from the platform's side. A deployment leaves, a
 * collection arrives, a service fee is revenue recorded against a creator.
 */
export const CAMPAIGN_ENTRY_DIRECTION: Record<
  (typeof CAMPAIGN_ENTRY_KINDS)[number],
  'out' | 'in'
> = {
  Deployment: 'out',
  Collection: 'in',
  'Service fee': 'in',
};

const campaignEntrySchema = new Schema(
  {
    ref: { type: String, required: true, unique: true, index: true },
    campaign: { type: Schema.Types.ObjectId, ref: 'Campaign', default: null, index: true },
    /** The campaign name as filed, so a later rename cannot rewrite history. */
    campaignName: { type: String, default: '' },
    /** Who the movement was with: a creator, an organisation, the platform. */
    party: { type: String, default: 'Creator' },

    kind: { type: String, enum: CAMPAIGN_ENTRY_KINDS, required: true, index: true },
    /** Always positive. The direction comes from the kind, not from a sign. */
    amount: { type: Number, required: true, min: 0 },

    at: { type: Date, required: true, index: true },
    /** The tranche this deployment released, where it was one. */
    tranche: { type: Number, default: null },
    /**
     * Set on a collection once a distribution run has split it to investors,
     * so a collection cannot be distributed twice.
     */
    distributedAt: { type: Date, default: null },
    note: { type: String, default: '', trim: true, maxlength: 400 },
  },
  { timestamps: true },
);

campaignEntrySchema.index({ campaign: 1, at: -1 });

export type CampaignEntryDoc = InferSchemaType<typeof campaignEntrySchema>;

export const CampaignEntry: Model<CampaignEntryDoc> =
  (models.CampaignEntry as Model<CampaignEntryDoc>) ||
  model<CampaignEntryDoc>('CampaignEntry', campaignEntrySchema);
