import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/**
 * The ledger. One record per money movement on one investor's position.
 *
 * This collection is the only place a capital figure is recorded. Deployed,
 * principal repaid and investor earnings are summed from it rather than
 * stored on the commitment, so there is nothing to drift: a rolled-up copy
 * can disagree with the entries behind it, and then neither number can be
 * trusted.
 *
 * Records are append-only. A mistake is corrected by a reversing entry, never
 * by editing what was written, so the history stays auditable.
 */
export const TRANSACTION_KINDS = [
  'Commitment',
  'Capital call',
  'Principal repayment',
  'Investor earnings',
] as const;

export const TRANSACTION_STATES = ['Pending', 'Settled'] as const;

/**
 * Which way the money moves, from the investor's side. A commitment is
 * neither: it records an obligation, not a payment.
 */
export const TRANSACTION_DIRECTION: Record<(typeof TRANSACTION_KINDS)[number], 'out' | 'in' | 'none'> =
  {
    Commitment: 'none',
    'Capital call': 'out',
    'Principal repayment': 'in',
    'Investor earnings': 'in',
  };

const transactionSchema = new Schema(
  {
    ref: { type: String, required: true, unique: true, index: true },
    investor: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    campaign: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true, index: true },
    commitment: { type: Schema.Types.ObjectId, ref: 'Commitment', required: true, index: true },

    kind: { type: String, enum: TRANSACTION_KINDS, required: true, index: true },
    /** Always positive. The direction comes from the kind, not from a sign. */
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: TRANSACTION_STATES, default: 'Settled', index: true },

    /** When the movement happened, which is not when the row was written. */
    at: { type: Date, required: true, index: true },
    /** The campaign tranche this call belongs to, where it is one. */
    tranche: { type: Number, default: null },
    note: { type: String, default: '', trim: true, maxlength: 400 },
  },
  { timestamps: true },
);

transactionSchema.index({ investor: 1, at: -1 });

export type TransactionDoc = InferSchemaType<typeof transactionSchema>;

export const Transaction: Model<TransactionDoc> =
  (models.Transaction as Model<TransactionDoc>) ||
  model<TransactionDoc>('Transaction', transactionSchema);
