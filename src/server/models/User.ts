import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/** Mirrors the account types the /register screen offers, plus 'admin'. */
export const USER_ROLES = ['creator', 'investor', 'partner', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const VERIFICATION_STATES = ['unverified', 'pending', 'verified', 'rejected'] as const;
export type VerificationState = (typeof VERIFICATION_STATES)[number];

const userSchema = new Schema(
  {
    /** Human reference shown in the admin queue, e.g. USR-1081. */
    ref: { type: String, default: '', index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    /** bcrypt hash. Never selected by default — ask for it explicitly. */
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: USER_ROLES, required: true, index: true },

    /** Shown in the portal masthead and the account block. */
    organisation: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },

    /** Investor onboarding state. Creators and admins stay 'verified'. */
    verification: { type: String, enum: VERIFICATION_STATES, default: 'unverified', index: true },
    verifiedAt: { type: Date, default: null },

    /** Profile fields the settings screen edits. */
    country: { type: String, default: 'us' },
    bio: { type: String, default: '' },

    /** Security preferences from the settings screen. */
    twoFactorOnNewDevice: { type: Boolean, default: true },
    alertOnDocumentDownload: { type: Boolean, default: true },

    /** Set false to suspend sign-in without deleting the record. */
    active: { type: Boolean, default: true, index: true },
    lastSignInAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof userSchema>;

export const User: Model<UserDoc> =
  (models.User as Model<UserDoc>) || model<UserDoc>('User', userSchema);
