import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/** The four types the upload dialog offers, plus what administration files. */
export const DOCUMENT_KINDS = [
  'Blueprint',
  'Plan',
  'Financial',
  'Agreement',
  'Supporting',
] as const;

/**
 * 'Released' is the only state an investor can see. A document is the
 * creator's until an administrator releases it.
 */
export const DOCUMENT_STATES = ['Draft', 'In review', 'Released', 'Rejected'] as const;

const documentSchema = new Schema(
  {
    ref: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    kind: { type: String, enum: DOCUMENT_KINDS, required: true, index: true },
    version: { type: Number, required: true, min: 1 },
    status: { type: String, enum: DOCUMENT_STATES, default: 'In review', index: true },

    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    campaign: { type: Schema.Types.ObjectId, ref: 'Campaign', default: null, index: true },

    /**
     * The file itself is on disk, outside the served folder — these are the
     * only details that belong in the database.
     */
    storedName: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true, min: 0 },

    note: { type: String, default: '' },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    releasedAt: { type: Date, default: null },
    releasedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    /** Shown to the creator when an administrator rejects a version. */
    reviewNote: { type: String, default: '' },

    /** Counted for the "downloaded by an investor" alert. */
    downloads: { type: Number, default: 0 },
  },
  { timestamps: true },
);

/** One version number per document name, per owner. */
documentSchema.index({ owner: 1, name: 1, version: 1 }, { unique: true });

export type DocumentDoc = InferSchemaType<typeof documentSchema>;

export const DocumentFile: Model<DocumentDoc> =
  (models.DocumentFile as Model<DocumentDoc>) ||
  model<DocumentDoc>('DocumentFile', documentSchema);
