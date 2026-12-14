import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/** Mirrors `CampaignStatus` in src/data/campaigns.ts — the UI reads these strings directly. */
export const CAMPAIGN_STATUSES = [
  'Syndication open',
  'In review',
  'Funded',
  'Repaying',
  'Settled',
] as const;

export const CAMPAIGN_CATEGORIES = ['Tabletop', 'Hardware', 'Design'] as const;

export const DOCUMENT_STATES = ['Uploaded', 'In review', 'Missing'] as const;

const spendSchema = new Schema(
  { label: { type: String, required: true }, amount: { type: Number, required: true } },
  { _id: false },
);

const docSchema = new Schema(
  {
    name: { type: String, required: true },
    status: { type: String, enum: DOCUMENT_STATES, required: true },
  },
  { _id: false },
);

const campaignSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: CAMPAIGN_CATEGORIES, required: true, index: true },
    status: { type: String, enum: CAMPAIGN_STATUSES, required: true, index: true },

    blurb: { type: String, default: '' },
    story: { type: String, default: '' },

    /** Who filed it. Null for the illustrative records the seed loads. */
    owner: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    creator: { type: String, default: '' },
    quote: { type: String, default: '' },

    pledged: { type: Number, default: 0 },
    goal: { type: Number, required: true },
    capitalRequested: { type: Number, default: null },
    committed: { type: Number, default: 0 },
    deployed: { type: Number, default: 0 },
    investorCount: { type: Number, default: 0 },

    daysToClose: { type: Number, default: null },
    closesLabel: { type: String, default: '' },
    kickstarterUrl: { type: String, default: '' },

    photoLabel: { type: String, default: 'Campaign photo' },
    photo: { type: String, default: null },
    photoAlt: { type: String, default: null },
    tint: { type: String, required: true },
    tintText: { type: String, required: true },
    featured: { type: Boolean, default: false, index: true },

    spend: { type: [spendSchema], default: undefined },
    documents: { type: [docSchema], default: undefined },

    /**
     * A creator's unsubmitted work. Drafts are theirs alone: the marketplace
     * reads exclude them, and only the owner can see or change one.
     */
    draft: { type: Boolean, default: false, index: true },
    submittedAt: { type: Date, default: null },

    /** Filed with the campaign record, for the review queue to read. */
    stage: { type: String, default: '' },
    launchDate: { type: String, default: '' },
    closeDate: { type: String, default: '' },
    backers: { type: Number, default: 0 },
    averagePledge: { type: Number, default: 0 },
    rewards: { type: String, default: '' },
    productSummary: { type: String, default: '' },
    capitalUse: { type: String, default: '' },
    releasePreference: { type: String, default: '' },

    /** True for the records the seed loads, so they can be told apart later. */
    illustrative: { type: Boolean, default: false, index: true },

    /*
     * Where the submission stands with administration. This is a different
     * axis from `status`, which is the campaign's public lifecycle: a campaign
     * can be Approved here and Syndication open there, and the two must not be
     * conflated.
     */
    reviewState: {
      type: String,
      enum: ['Not submitted', 'Submitted', 'In review', 'Information requested', 'Approved', 'Declined'],
      default: 'Not submitted',
      index: true,
    },
    /** Administrators only. Never sent to a creator or an investor. */
    reviewNotes: { type: String, default: '', maxlength: 4000 },
    reviewedAt: { type: Date, default: null },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true },
);

export type CampaignDoc = InferSchemaType<typeof campaignSchema>;

export const Campaign: Model<CampaignDoc> =
  (models.Campaign as Model<CampaignDoc>) || model<CampaignDoc>('Campaign', campaignSchema);
