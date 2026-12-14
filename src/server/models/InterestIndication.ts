import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/**
 * An indication of interest in a syndicate.
 *
 * Deliberately not a commitment: it is what the investor is willing to
 * consider, recorded so an administrator can allocate. Nothing is binding
 * until a commitment is signed, which the express-interest dialog says.
 */
export const INTEREST_STATES = [
  'Recorded',
  'Under review',
  'Allocated',
  'Declined',
  'Withdrawn',
] as const;

/** What the dialog's "Capital availability" offers. */
export const AVAILABILITY = ['immediate', '7', '14'] as const;

const interestSchema = new Schema(
  {
    ref: { type: String, required: true, unique: true, index: true },
    investor: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    campaign: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true, index: true },

    amount: { type: Number, required: true, min: 0 },
    availability: { type: String, enum: AVAILABILITY, default: '7' },

    /**
     * The risk acknowledgement, held as a fact with its time. The dialog
     * cannot be submitted without it, and the record keeps the evidence.
     */
    acknowledged: { type: Boolean, required: true },
    acknowledgedAt: { type: Date, default: Date.now },

    status: { type: String, enum: INTEREST_STATES, default: 'Recorded', index: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewNote: { type: String, default: '' },
  },
  { timestamps: true },
);

/** One live indication per investor per campaign. */
interestSchema.index(
  { investor: 1, campaign: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ['Recorded', 'Under review'] } } },
);

export type InterestDoc = InferSchemaType<typeof interestSchema>;

export const InterestIndication: Model<InterestDoc> =
  (models.InterestIndication as Model<InterestDoc>) ||
  model<InterestDoc>('InterestIndication', interestSchema);
