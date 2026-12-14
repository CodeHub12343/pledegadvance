import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

export const FUNDING_STATES = [
  'Draft',
  'Submitted',
  'In review',
  'Approved',
  'Declined',
  'Withdrawn',
] as const;

export const TRANCHE_STATES = ['Released', 'Held', 'Scheduled', 'Repaid'] as const;

/**
 * One release of approved capital.
 *
 * Approved is not deployed: a tranche moves from Scheduled to Released only
 * when an administrator decides, and Held is a decision too — it names what
 * is outstanding rather than leaving the creator guessing.
 */
const trancheSchema = new Schema(
  {
    no: { type: Number, required: true },
    label: { type: String, default: '' },
    amount: { type: Number, required: true, min: 0 },
    state: { type: String, enum: TRANCHE_STATES, default: 'Scheduled' },
    condition: { type: String, default: '' },
    releasedAt: { type: Date, default: null },
    /** Why it is held, shown to the creator verbatim. */
    holdReason: { type: String, default: '' },
  },
  { _id: false },
);

/** The conversation between the creator and the review team. */
const entrySchema = new Schema(
  {
    who: { type: String, required: true },
    admin: { type: Boolean, default: false },
    text: { type: String, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
);

/** What the funding-activity screen lists. */
const eventSchema = new Schema(
  {
    at: { type: Date, default: Date.now },
    kind: { type: String, default: 'release' },
    event: { type: String, required: true },
    detail: { type: String, default: '' },
    amount: { type: Number, default: 0 },
    ref: { type: String, default: '' },
  },
  { _id: false },
);

const fundingApplicationSchema = new Schema(
  {
    ref: { type: String, required: true, unique: true, index: true },
    campaign: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true, index: true },
    creator: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    amountRequested: { type: Number, required: true, min: 0 },
    /** Null until an administrator decides. Never assumed equal to requested. */
    amountApproved: { type: Number, default: null },

    status: { type: String, enum: FUNDING_STATES, default: 'Submitted', index: true },
    structure: { type: String, default: '' },
    useOfFunds: { type: String, default: '' },

    tranches: { type: [trancheSchema], default: [] },
    thread: { type: [entrySchema], default: [] },
    events: { type: [eventSchema], default: [] },

    submittedAt: { type: Date, default: null },
    decidedAt: { type: Date, default: null },
    decidedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    decisionNote: { type: String, default: '' },
  },
  { timestamps: true },
);

export type FundingApplicationDoc = InferSchemaType<typeof fundingApplicationSchema>;

export const FundingApplication: Model<FundingApplicationDoc> =
  (models.FundingApplication as Model<FundingApplicationDoc>) ||
  model<FundingApplicationDoc>('FundingApplication', fundingApplicationSchema);
