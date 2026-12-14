import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/**
 * A message in a portal inbox.
 *
 * `fromLabel` is kept beside the sender reference because an investor is
 * shown to a creator as "Investor D", not by name — the label is what the
 * recipient may see, and it must not change if the account is renamed.
 */
const messageSchema = new Schema(
  {
    to: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    from: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    fromLabel: { type: String, required: true },
    /** Groups a reply with what it answers. */
    thread: { type: String, default: '', index: true },
    subject: { type: String, default: '' },
    text: { type: String, required: true },
    read: { type: Boolean, default: false, index: true },
    campaign: { type: Schema.Types.ObjectId, ref: 'Campaign', default: null },
  },
  { timestamps: true },
);

export type MessageDoc = InferSchemaType<typeof messageSchema>;

export const Message: Model<MessageDoc> =
  (models.Message as Model<MessageDoc>) || model<MessageDoc>('Message', messageSchema);
