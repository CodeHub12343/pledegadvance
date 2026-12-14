import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/**
 * The deployment schedule for a campaign's marketing capital.
 *
 * Versioned, never overwritten: an administrator releases a tranche against
 * the plan that was current when they decided, so editing a plan in place
 * would rewrite the basis of a decision already made.
 */
export const PLAN_STATES = ['Draft', 'Submitted', 'Released', 'Superseded'] as const;

const channelSchema = new Schema(
  {
    name: { type: String, required: true },
    budget: { type: Number, required: true, min: 0 },
    /** Percentage of the plan total. Stored as filed, recomputed on save. */
    share: { type: Number, default: 0 },
    color: { type: String, default: '#2E1065' },
  },
  { _id: false },
);

const milestoneSchema = new Schema(
  {
    when: { type: String, required: true },
    target: { type: String, required: true },
    metric: { type: String, default: '' },
    state: { type: String, enum: ['done', 'current', 'upcoming'], default: 'upcoming' },
  },
  { _id: false },
);

const marketingPlanSchema = new Schema(
  {
    campaign: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true, index: true },
    /** 1, 2, 3 — the screen shows this as "v4". */
    version: { type: Number, required: true, min: 1 },
    status: { type: String, enum: PLAN_STATES, default: 'Draft', index: true },

    objective: { type: String, default: '' },
    audience: { type: String, default: '' },
    geography: { type: String, default: '' },
    promotion: { type: String, default: '' },

    channels: { type: [channelSchema], default: [] },
    milestones: { type: [milestoneSchema], default: [] },

    createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true },
);

/** One version number per campaign. */
marketingPlanSchema.index({ campaign: 1, version: 1 }, { unique: true });

export type MarketingPlanDoc = InferSchemaType<typeof marketingPlanSchema>;

export const MarketingPlan: Model<MarketingPlanDoc> =
  (models.MarketingPlan as Model<MarketingPlanDoc>) ||
  model<MarketingPlanDoc>('MarketingPlan', marketingPlanSchema);
