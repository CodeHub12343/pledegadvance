/**
 * Removes what a Phase 11 verification run leaves behind: the throwaway
 * account, the throwaway campaign, and the entries their actions produced.
 *
 * Kept separate from the seed because the seed establishes a known state and
 * should not be in the business of knowing what a test did.
 */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import { AuditLog, Campaign, Notification, User } from '../src/server/models';

const TEST_EMAILS = ['phase11@example.com', 'phase11b@example.com'];
const TEST_SLUG = 'phase-eleven-draft';

async function main() {
  await connectToDatabase();

  const users = await User.find({ email: { $in: TEST_EMAILS } })
    .select('_id')
    .lean();
  const ids = users.map((u) => u._id);

  const removed = {
    users: (await User.deleteMany({ email: { $in: TEST_EMAILS } })).deletedCount,
    campaigns: (await Campaign.deleteMany({ slug: TEST_SLUG })).deletedCount,
    notifications: ids.length
      ? (await Notification.deleteMany({ user: { $in: ids } })).deletedCount
      : 0,
    audit: (
      await AuditLog.deleteMany({
        $or: [
          { actor: { $in: TEST_EMAILS } },
          { subject: { $in: [...TEST_EMAILS, TEST_SLUG] } },
          { kind: { $in: ['user.password', 'user.preference', 'document.download'] } },
        ],
      })
    ).deletedCount,
    /* Alerts and account notices a test produced for the seeded accounts. */
    alerts: (
      await Notification.deleteMany({
        $or: [
          { title: { $regex: ' was opened$' } },
          { title: { $regex: '^Your account' } },
          { title: { $regex: '^Your identity' } },
          { title: { $regex: '^Your verification' } },
        ],
      })
    ).deletedCount,
  };

  console.log('removed', removed);

  /*
   * After a re-seed the data is back to the state the seed establishes, so any
   * entry that is not the seed's own describes a change that no longer exists.
   * Leaving them would make the audit log assert things the records contradict.
   *
   * This is a test-cleanup action and nothing else. In use the log is
   * append-only, which is why no handler can do this and no screen offers it.
   */
  if (process.argv.includes('--all')) {
    const stale = await AuditLog.deleteMany({ kind: { $ne: 'seed' } });
    console.log(`also removed ${stale.deletedCount} entries left by earlier test runs`);
  }

  const left = await User.countDocuments({ email: { $regex: 'example.com$' } });
  console.log(`accounts on example.com remaining: ${left}`);

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
