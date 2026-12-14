import { connectToDatabase } from './db';
import { AuditLog } from './models';
import { nextRef } from './refs';

/**
 * Recording administrative action.
 *
 * Every mutation an administrator can make writes one of these, with the value
 * before and after, so a figure on a screen can always be traced to the
 * decision that set it and the person who made it. Entries are never updated
 * or deleted.
 *
 * It is written after the change has succeeded, not before: an entry for a
 * change that failed would be a false record. A failure to write the entry is
 * not allowed to fail the request either — the change has already happened,
 * and hiding it would be worse than an unlogged one — so it is reported to the
 * server log instead.
 */
export async function recordAction(entry: {
  actor: string;
  actorUser?: string | null;
  action: string;
  kind: string;
  subject?: string;
  before?: unknown;
  after?: unknown;
}) {
  try {
    await connectToDatabase();
    await AuditLog.create({
      ref: await nextRef('AUD'),
      actor: entry.actor,
      actorUser: entry.actorUser ?? null,
      action: entry.action,
      kind: entry.kind,
      subject: entry.subject ?? '',
      before: entry.before ?? null,
      after: entry.after ?? null,
      at: new Date(),
    });
  } catch (error) {
    console.error('[audit] failed to record', entry.kind, error);
  }
}
