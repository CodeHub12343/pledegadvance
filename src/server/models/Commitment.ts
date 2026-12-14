import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/**
 * A signed position in a campaign's syndicate.
 *
 * Only the committed figure lives here, because only it is decided here: it is
 * what the investor signed for. Deployed capital, principal repaid and
 * investor earnings are movements of money, so they are entries in the
 * Transaction ledger and are summed from it. Keeping a copy of those totals on
 * this document would give every figure two homes, and a stale copy is worse
 * than a slower read.
 *
 * The four capital states are still never added together: committed is an
 * obligation, deployed is capital at work, repaid is principal returned, and
 * earnings are a distribution. Adding any two of them describes nothing.
 */
export const COMMITMENT_STATES = [
  'Pending decision',
  'Signed',
  'Deploying',
  'Repaying',
  'Settled',
  'Cancelled',
] as const;

const commitmentSchema = new Schema(
  {
    ref: { type: String, required: true, unique: true, index: true },
    investor: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    campaign: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true, index: true },
    /** The indication this came from, where there was one. */
    interest: { type: Schema.Types.ObjectId, ref: 'InterestIndication', default: null },

    committed: { type: Number, required: true, min: 0 },

    status: { type: String, enum: COMMITMENT_STATES, default: 'Pending decision', index: true },
    /** Null until the investor signs; a commitment is not binding before that. */
    signedAt: { type: Date, default: null },
    /** When the decision window closes, for the pending-decision screens. */
    decisionBy: { type: Date, default: null },

    /**
     * The participation agreement. There is no signing flow yet, so this
     * records the agreement's reference and where it stands, and the screens
     * say plainly that no file is available to download.
     */
    agreementRef: { type: String, default: '' },
    agreementStatus: {
      type: String,
      enum: ['Not issued', 'Awaiting signature', 'Executed'],
      default: 'Not issued',
    },
    agreementDue: { type: Date, default: null },
  },
  { timestamps: true },
);

export type CommitmentDoc = InferSchemaType<typeof commitmentSchema>;

export const Commitment: Model<CommitmentDoc> =
  (models.Commitment as Model<CommitmentDoc>) ||
  model<CommitmentDoc>('Commitment', commitmentSchema);
