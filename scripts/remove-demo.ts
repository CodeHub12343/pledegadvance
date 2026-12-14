/**
 * Delete every demo account, and everything that only existed because of them.
 *
 * Run this before a database serves anybody:
 *
 *   npm run demo:remove            # show what would go
 *   npm run demo:remove -- --yes   # actually delete it
 *
 * It reports first and deletes only when told to, because a wrong MONGODB_URI
 * would otherwise take real accounts with it. The dry run is the default for
 * that reason.
 *
 * Scope is deliberately narrow: the demo accounts themselves, and the records
 * owned by or addressed to them. Illustrative campaigns are left alone unless
 * --illustrative is given — they are harmless on their own, and somebody may
 * want the marketplace populated while the real one fills up.
 */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import {
  Campaign,
  Commitment,
  DocumentFile,
  FundingApplication,
  Message,
  Notification,
  Transaction,
  User,
} from '../src/server/models';
import { demoAccountFilter, legacyDemoEmails } from './demo-accounts';

async function main() {
  const commit = process.argv.includes('--yes');
  const alsoIllustrative = process.argv.includes('--illustrative');

  await connectToDatabase();
  console.log(`connected to ${mongoose.connection.name}\n`);

  // Both the current demo domain and the addresses older seeds used.
  const filter = {
    $or: [demoAccountFilter, { email: { $in: legacyDemoEmails } }],
  };

  const accounts = await User.find(filter).select('email role').lean();
  if (!accounts.length) {
    console.log('No demo accounts in this database. Nothing to remove.');
    await mongoose.disconnect();
    return;
  }

  const ids = accounts.map((a) => a._id);

  const counts = {
    accounts: accounts.length,
    commitments: await Commitment.countDocuments({ investor: { $in: ids } }),
    transactions: await Transaction.countDocuments({ investor: { $in: ids } }),
    notifications: await Notification.countDocuments({ user: { $in: ids } }),
    messages: await Message.countDocuments({ $or: [{ from: { $in: ids } }, { to: { $in: ids } }] }),
    documents: await DocumentFile.countDocuments({ owner: { $in: ids } }),
    applications: await FundingApplication.countDocuments({ creator: { $in: ids } }),
    illustrativeCampaigns: alsoIllustrative
      ? await Campaign.countDocuments({ illustrative: true })
      : 0,
  };

  for (const a of accounts) console.log(`  ${a.role.padEnd(9)} ${a.email}`);
  console.log('');
  for (const [what, n] of Object.entries(counts)) {
    if (what !== 'accounts') console.log(`  ${String(n).padStart(4)}  ${what}`);
  }
  console.log('');

  if (!commit) {
    console.log('Dry run — nothing was deleted. Re-run with --yes to remove all of the above.');
    if (!alsoIllustrative) {
      console.log('Add --illustrative to also remove the seeded campaigns.');
    }
    await mongoose.disconnect();
    return;
  }

  await Promise.all([
    Commitment.deleteMany({ investor: { $in: ids } }),
    Transaction.deleteMany({ investor: { $in: ids } }),
    Notification.deleteMany({ user: { $in: ids } }),
    Message.deleteMany({ $or: [{ from: { $in: ids } }, { to: { $in: ids } }] }),
    DocumentFile.deleteMany({ owner: { $in: ids } }),
    FundingApplication.deleteMany({ creator: { $in: ids } }),
  ]);
  if (alsoIllustrative) await Campaign.deleteMany({ illustrative: true });
  await User.deleteMany({ _id: { $in: ids } });

  console.log(`Removed ${accounts.length} demo account(s) and their records.`);
  console.log(
    'Audit entries are left in place: the log is append-only, and what it\n' +
      'records happened, whoever it happened to.',
  );

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
