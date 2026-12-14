/** Reads back Phase 7 records. Add --clean to remove the test ones. */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import { Campaign, Commitment, InterestIndication, Notification, User } from '../src/server/models';
import { ledgerForCampaign } from '../src/server/ledger';

const TEST_EMAILS = ['phase7-test@example.com'];

async function main() {
  await connectToDatabase();

  const campaigns = await Campaign.find().select('slug capitalRequested committed deployed investorCount').lean();
  for (const c of campaigns) {
    const signed = await Commitment.find({
      campaign: c._id,
      status: { $in: ['Signed', 'Deploying', 'Repaying', 'Settled'] },
    }).lean();
    const sum = signed.reduce((n, x) => n + (x.committed ?? 0), 0);
    const { deployed } = await ledgerForCampaign(c._id);
    const agrees = sum === (c.committed ?? 0) && deployed === (c.deployed ?? 0) && signed.length === (c.investorCount ?? 0);
    console.log(
      `${c.slug.padEnd(18)} sought=${String(c.capitalRequested ?? 0).padEnd(7)} ` +
        `committed=${sum}/${c.committed} deployed=${deployed}/${c.deployed} ` +
        `participants=${signed.length}/${c.investorCount} ${agrees ? 'agrees' : 'DISAGREES'}`,
    );
  }

  for (const i of await InterestIndication.find().lean()) {
    console.log(`${i.ref} ${i.status} amount=${i.amount} availability=${i.availability} acknowledged=${i.acknowledged}`);
  }

  if (process.argv.includes('--clean')) {
    const users = await User.find({ email: { $in: TEST_EMAILS } }).select('_id').lean();
    const ids = users.map((u) => u._id);
    const interests = await InterestIndication.deleteMany({});
    const notes = await Notification.deleteMany({ title: { $regex: 'Interest recorded' } });
    const accounts = await User.deleteMany({ _id: { $in: ids } });
    console.log(
      `cleaned: ${interests.deletedCount} indications, ${notes.deletedCount} notifications, ${accounts.deletedCount} test accounts`,
    );
  }

  await mongoose.disconnect();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
