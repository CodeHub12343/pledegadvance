import type { Types } from 'mongoose';
import { connectToDatabase } from './db';
import { Notification, type NotificationKind, type NotificationTone } from './models';

/**
 * Telling somebody something happened.
 *
 * Every notification in the application goes through here, for one reason: the
 * `kind` is typed against the model's own enum, so a value the schema would
 * reject cannot be written in the first place.
 *
 * It was not always so. Three call sites passed a kind the enum does not
 * have — `'Documents'` for `'Document'`, and `'Capital'`, which is not a kind
 * at all — and because each wrapped its write in a catch, the notice simply
 * never arrived. A creator was never told their document had been released,
 * an investor was never told money had been distributed to them, and no
 * screen said otherwise. A free-text field that only fails at runtime, inside
 * a catch, is a bug that can live indefinitely.
 *
 * The catch stays, and deliberately: a notice that cannot be written must not
 * fail the thing it is about. Releasing a tranche and then rolling it back
 * because an inbox row would not save would be far worse. But the failure is
 * now the unexpected case rather than a silent default, and it is reported
 * here in one place.
 */
export async function notify(entry: {
  user: Types.ObjectId | string;
  kind: NotificationKind;
  tone?: NotificationTone;
  title: string;
  body?: string;
  href?: string;
}): Promise<boolean> {
  try {
    await connectToDatabase();
    // `read` and `createdAt` come from the schema's own defaults.
    await Notification.create({
      user: entry.user,
      kind: entry.kind,
      tone: entry.tone ?? 'neutral',
      title: entry.title,
      body: entry.body ?? '',
      href: entry.href ?? '',
    });
    return true;
  } catch (error) {
    console.error('[notify] could not write', entry.kind, entry.title, error);
    return false;
  }
}

/** Several people, one notice each. Returns how many were told. */
export async function notifyAll(
  entries: Parameters<typeof notify>[0][],
): Promise<number> {
  let told = 0;
  for (const entry of entries) {
    if (await notify(entry)) told += 1;
  }
  return told;
}
