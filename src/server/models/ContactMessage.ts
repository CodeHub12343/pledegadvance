import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/** The five options in the subject select on /contact. */
export const CONTACT_SUBJECTS = [
  'general',
  'financing',
  'partnership',
  'investor',
  'support',
] as const;

/** Where an enquiry stands. Administration works this queue in Phase 10. */
export const MESSAGE_STATES = ['New', 'In progress', 'Answered', 'Closed'] as const;

const contactMessageSchema = new Schema(
  {
    /** Human reference quoted back to the sender, e.g. MSG-2041. */
    ref: { type: String, required: true, unique: true, index: true },
    subject: { type: String, enum: CONTACT_SUBJECTS, required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    organisation: { type: String, trim: true, default: '' },
    campaign: { type: String, trim: true, default: '' },
    message: { type: String, required: true },
    /** The consent checkbox was ticked. Required by the form, recorded here. */
    consent: { type: Boolean, required: true },

    status: { type: String, enum: MESSAGE_STATES, default: 'New', index: true },
    /** Set when a signed-in visitor sent it; null for anonymous enquiries. */
    sentBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    handledBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    answeredAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type ContactMessageDoc = InferSchemaType<typeof contactMessageSchema>;

export const ContactMessage: Model<ContactMessageDoc> =
  (models.ContactMessage as Model<ContactMessageDoc>) ||
  model<ContactMessageDoc>('ContactMessage', contactMessageSchema);
