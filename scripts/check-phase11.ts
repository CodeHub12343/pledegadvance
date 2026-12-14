/**
 * The cross-cutting sweep.
 *
 * Phase 11 made two claims: that every mutation worth a trail writes one, and
 * that every notification actually reaches somebody. This checks both against
 * the database rather than against the code, because the bug it was written
 * to catch — a notification kind the schema rejects, swallowed by a catch —
 * looks perfectly fine in the source.
 *
 * Add --clean to remove the entries a test run produced.
 */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import { AuditLog, Notification, NOTIFICATION_KINDS } from '../src/server/models';

/** Mirrors categoryOf in src/server/admin-platform.ts. */
const RELEASING = new Set(['release', 'withhold', 'hold', 'reject', 'collect', 'distribute']);

function categoryOf(kind: string) {
  const [subject, verb] = kind.split('.');
  if (subject === 'user') return 'Account';
  if (subject === 'setting') return 'Setting';
  if (subject === 'document') return verb === 'download' ? 'Access' : 'Release';
  if (subject === 'repayment' || subject === 'distribution') return 'Release';
  if (subject === 'funding') return (RELEASING.has(verb) ? 'Release' : 'Decision');
  return 'Decision';
}

/* Every kind a handler can write, and where from. Kept here so a kind that */
/* stops being written shows up as a gap rather than quietly disappearing.  */
const EXPECTED: Record<string, string> = {
  'user.register': 'POST /api/auth/register',
  'user.password': 'POST /api/account/password',
  'user.email': 'PATCH /api/account/profile',
  'user.preference': 'PATCH /api/account/preferences',
  'user.update': 'PATCH /api/admin/users',
  'campaign.submit': 'PATCH /api/creator/campaigns/[slug]',
  'campaign.edit': 'PATCH /api/creator/campaigns/[slug]',
  'campaign.approve': 'POST /api/admin/campaigns',
  'campaign.decline': 'POST /api/admin/campaigns',
  'campaign.request': 'POST /api/admin/campaigns',
  'campaign.start': 'POST /api/admin/campaigns',
  'funding.release': 'POST /api/admin/funding',
  'funding.hold': 'POST /api/admin/funding',
  'repayment.collect': 'POST /api/admin/repayments',
  'distribution.run': 'POST /api/admin/distributions',
  'document.release': 'PATCH /api/admin/documents',
  'document.withhold': 'PATCH /api/admin/documents',
  'document.reject': 'PATCH /api/admin/documents',
  'document.download': 'GET /api/documents/[id]/file',
  'setting.update': 'PATCH /api/admin/settings',
  'partnership.decide': 'PATCH /api/admin/partnerships',
  'blueprint.update': 'PATCH /api/admin/shark-ready',
};

async function main() {
  await connectToDatabase();

  console.log('--- audit entries by kind');
  const kinds = await AuditLog.aggregate<{ _id: string; n: number; last: Date }>([
    { $group: { _id: '$kind', n: { $sum: 1 }, last: { $max: '$at' } } },
    { $sort: { _id: 1 } },
  ]);
  const seen = new Set(kinds.map((k) => k._id));
  for (const k of kinds) {
    const known = k._id === 'seed' || k._id in EXPECTED;
    console.log(
      `  ${k._id.padEnd(22)} ${String(k.n).padStart(3)} entries  ` +
        `${categoryOf(k._id).padEnd(9)} ${known ? '' : '<- written by nothing this script knows about'}`,
    );
  }

  const never = Object.keys(EXPECTED).filter((k) => !seen.has(k));
  console.log(
    never.length
      ? `\n  never written yet (a handler exists, nothing has triggered it): ${never.join(', ')}`
      : '\n  every expected kind has been written at least once',
  );

  console.log('\n--- notifications: every kind the schema accepts');
  const notes = await Notification.aggregate<{ _id: string; n: number; unread: number }>([
    {
      $group: {
        _id: '$kind',
        n: { $sum: 1 },
        unread: { $sum: { $cond: ['$read', 0, 1] } },
      },
    },
    { $sort: { _id: 1 } },
  ]);
  let allValid = true;
  for (const k of notes) {
    const valid = (NOTIFICATION_KINDS as readonly string[]).includes(k._id);
    if (!valid) allValid = false;
    console.log(
      `  ${String(k._id).padEnd(12)} ${String(k.n).padStart(3)} (${k.unread} unread) ` +
        `${valid ? '' : '<- NOT A VALID KIND; these could not have been written'}`,
    );
  }
  console.log(
    allValid
      ? '  every stored notification carries a kind the schema accepts'
      : '  SOMETHING STORED AN INVALID KIND',
  );

  console.log('\n--- notifications with nobody to read them');
  const orphaned = await Notification.countDocuments({ user: null });
  console.log(`  ${orphaned} with no recipient`);

  if (process.argv.includes('--clean')) {
    const audit = await AuditLog.deleteMany({
      kind: { $in: ['user.preference', 'user.password', 'user.email', 'document.download'] },
    });
    const notes = await Notification.deleteMany({
      $or: [
        { title: { $regex: ' was opened$' } },
        { title: { $regex: '^Your account' } },
        { title: { $regex: '^Your identity' } },
        { title: { $regex: '^Your verification' } },
      ],
    });
    console.log(
      `\ncleaned: ${audit.deletedCount} audit entries, ${notes.deletedCount} notifications`,
    );
  }

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
