import { Schema, model, models, type Model, type InferSchemaType } from 'mongoose';

/**
 * Append-only record of administrative action. Every mutation that an
 * administrator can make writes one of these; nothing deletes them.
 */
const auditLogSchema = new Schema(
  {
    /** Human reference shown in the admin table, e.g. AUD-8841. */
    ref: { type: String, required: true, unique: true, index: true },
    /** Email, or 'system' for automated entries. */
    actor: { type: String, required: true, index: true },
    actorUser: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    /** One line, as the table renders it: 'Held tranche 3 · Sphere of Kings'. */
    action: { type: String, required: true },
    /** Machine-readable grouping, e.g. 'campaign.approve'. */
    kind: { type: String, default: '', index: true },
    /** What it acted on, when there is one. */
    subject: { type: String, default: '' },
    before: { type: Schema.Types.Mixed, default: null },
    after: { type: Schema.Types.Mixed, default: null },
    at: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false },
);

export type AuditLogDoc = InferSchemaType<typeof auditLogSchema>;

export const AuditLog: Model<AuditLogDoc> =
  (models.AuditLog as Model<AuditLogDoc>) || model<AuditLogDoc>('AuditLog', auditLogSchema);
