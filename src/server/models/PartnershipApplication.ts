import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/** The five form shapes the track pages use. */
export const TRACK_LAYOUTS = ['capital', 'operational', 'technical', 'creator', 'meeting'] as const;

/**
 * Mirrors the review states on the administration partnerships screen.
 * 'Withdrawn' is the applicant's own doing; the rest are an administrator's.
 */
export const APPLICATION_STATES = [
  'Submitted',
  'In review',
  'Approved',
  'Declined',
  'Withdrawn',
] as const;

const partnershipApplicationSchema = new Schema(
  {
    /** Human reference shown to the applicant and in the queue, e.g. PA-3307. */
    ref: { type: String, required: true, unique: true, index: true },

    /** The track applied to. Slug, number and name are kept as filed, so a
     *  later change to the track's copy does not rewrite the application. */
    track: { type: String, required: true, index: true },
    trackNo: { type: String, default: '' },
    trackName: { type: String, default: '' },
    layout: { type: String, enum: TRACK_LAYOUTS, required: true },

    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    organisation: { type: String, trim: true, default: '' },
    notes: { type: String, default: '' },
    consent: { type: Boolean, required: true },

    /**
     * The fields that differ by layout — indicative capacity, documentation
     * URL, preferred dates and so on. Held as filed rather than as columns
     * that are null for four layouts out of five.
     */
    details: { type: Map, of: String, default: {} },

    status: { type: String, enum: APPLICATION_STATES, default: 'Submitted', index: true },
    /** Why it was declined or approved. Internal, and never auto-sent. */
    decisionReason: { type: String, default: '', maxlength: 2000 },
    decidedAt: { type: Date, default: null },
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    /** Visible to the applicant. Internal notes live on the audit entry. */
    decisionNote: { type: String, default: '' },
  },
  { timestamps: true },
);

export type PartnershipApplicationDoc = InferSchemaType<typeof partnershipApplicationSchema>;

export const PartnershipApplication: Model<PartnershipApplicationDoc> =
  (models.PartnershipApplication as Model<PartnershipApplicationDoc>) ||
  model<PartnershipApplicationDoc>('PartnershipApplication', partnershipApplicationSchema);
