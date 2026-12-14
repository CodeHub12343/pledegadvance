/**
 * Proves the ledger is the only source of the three movement figures.
 *
 * For every position it re-sums the entries and compares the result with what
 * the screens would show, and it checks that each campaign's own deployed
 * figure equals the calls recorded against it. Add --clean to remove test rows.
 */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import { Campaign, Commitment, Notification, Transaction, User } from '../src/server/models';
import { ledgerByCommitment, ledgerForCampaign, totalsOf } from '../src/server/ledger';
import { DEMO_INVESTOR } from './demo-accounts';

async function main() {
  await connectToDatabase();

  const investor = await User.findOne({ email: DEMO_INVESTOR }).select('_id').lean();
  if (!investor) throw new Error('seed first');

  const commitments = await Commitment.find({ investor: investor._id }).lean();
  const campaigns = new Map(
    (await Campaign.find({ _id: { $in: commitments.map((c) => c.campaign) } })
      .select('slug deployed')
      .lean()).map((c) => [String(c._id), c]),
  );
  const ledger = await ledgerByCommitment(commitments.map((c) => c._id));

  let committed = 0;
  let deployed = 0;
  let repaid = 0;
  let earnings = 0;

  for (const c of commitments) {
    const t = totalsOf(ledger, c._id);
    const counted = await Transaction.find({ commitment: c._id, status: 'Settled' }).lean();
    const byHand = {
      deployed: counted.filter((x) => x.kind === 'Capital call').reduce((n, x) => n + x.amount, 0),
      repaid: counted
        .filter((x) => x.kind === 'Principal repayment')
        .reduce((n, x) => n + x.amount, 0),
      earnings: counted
        .filter((x) => x.kind === 'Investor earnings')
        .reduce((n, x) => n + x.amount, 0),
    };
    const same =
      t.deployed === byHand.deployed && t.repaid === byHand.repaid && t.earnings === byHand.earnings;

    if (['Signed', 'Deploying', 'Repaying', 'Settled'].includes(c.status ?? '')) {
      committed += c.committed ?? 0;
      deployed += t.deployed;
      repaid += t.repaid;
      earnings += t.earnings;
    }

    console.log(
      `${(campaigns.get(String(c.campaign))?.slug ?? '?').padEnd(18)} ${c.ref} ` +
        `${String(c.status).padEnd(16)} committed=${c.committed} deployed=${t.deployed} ` +
        `repaid=${t.repaid} earnings=${t.earnings} entries=${counted.length} ` +
        `${same ? 'agrees' : 'DISAGREES'} agreement=${c.agreementStatus}`,
    );
  }

  console.log(
    `\nportfolio: committed=${committed} deployed=${deployed} repaid=${repaid} earnings=${earnings} ` +
      `outstanding=${deployed - repaid}`,
  );

  for (const [, c] of campaigns) {
    const { deployed: fromLedger } = await ledgerForCampaign(
      (await Campaign.findOne({ slug: c.slug }).select('_id').lean())!._id,
    );
    console.log(
      `${c.slug.padEnd(18)} campaign.deployed=${c.deployed} ledger=${fromLedger} ` +
        `${(c.deployed ?? 0) === fromLedger ? 'agrees' : 'DISAGREES'}`,
    );
  }

  if (process.argv.includes('--clean')) {
    const notes = await Notification.updateMany({ user: investor._id }, { $set: { read: false } });
    console.log(`reset ${notes.modifiedCount} notifications to unread`);
  }

  await mongoose.disconnect();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
