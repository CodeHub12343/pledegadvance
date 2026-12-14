import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/**
 * A request for the Shark Ready Investor Blueprint, which Rabbit Capital
 * produces. The platform records the request and the delivered document; it
 * does not take payment or integrate with the provider.
 */
export const BLUEPRINT_STATES = [
  'Requested',
  'Awaiting payment',
  'Paid',
  'In production',
  'Delivered',
  'Cancelled',
] as const;

const blueprintRequestSchema = new Schema(
  {
    ref: { type: String, required: true, unique: true, index: true },
    creator: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    campaign: { type: Schema.Types.ObjectId, ref: 'Campaign', default: null },
    campaignName: { type: String, default: '' },

    contactName: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    notes: { type: String, default: '' },

    status: { type: String, enum: BLUEPRINT_STATES, default: 'Requested', index: true },
    /** The price as advertised when the request was made, held as filed. */
    priceQuoted: { type: String, default: '' },
    /**
     * Payment is taken by the provider, not here. This records only what an
     * administrator confirms, and never a card or an account number.
     */
    paymentConfirmedAt: { type: Date, default: null },
    paymentConfirmedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    deliveredDocument: { type: Schema.Types.ObjectId, ref: 'DocumentFile', default: null },
  },
  { timestamps: true },
);

export type BlueprintRequestDoc = InferSchemaType<typeof blueprintRequestSchema>;

export const BlueprintRequest: Model<BlueprintRequestDoc> =
  (models.BlueprintRequest as Model<BlueprintRequestDoc>) ||
  model<BlueprintRequestDoc>('BlueprintRequest', blueprintRequestSchema);
