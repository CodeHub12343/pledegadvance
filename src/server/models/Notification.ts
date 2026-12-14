import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/** The four groups the notifications screen filters by. */
export const NOTIFICATION_KINDS = ['Funding', 'Review', 'Investor', 'Document', 'Account'] as const;

/** The only values `kind` accepts. `notify()` is typed against this. */
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

/** Matches the badge tones the screen can render. */
export const NOTIFICATION_TONES = [
  'neutral',
  'royal',
  'gold',
  'success',
  'warning',
  'danger',
] as const;

/** The only values `tone` accepts. */
export type NotificationTone = (typeof NOTIFICATION_TONES)[number];

/**
 * One thing that happened that a user should know about.
 *
 * Separate from Message: a notification reports an event and links to it, a
 * message is something a person wrote and can be answered.
 */
const notificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    kind: { type: String, enum: NOTIFICATION_KINDS, default: 'Account', index: true },
    tone: { type: String, enum: NOTIFICATION_TONES, default: 'neutral' },
    title: { type: String, required: true },
    body: { type: String, default: '' },
    /** Where the thing it reports can be seen. */
    href: { type: String, default: '' },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

export type NotificationDoc = InferSchemaType<typeof notificationSchema>;

export const Notification: Model<NotificationDoc> =
  (models.Notification as Model<NotificationDoc>) ||
  model<NotificationDoc>('Notification', notificationSchema);
