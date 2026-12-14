/**
 * Proves the two ledgers agree.
 *
 * A tranche release pays a creator once and calls that amount from the
 * syndicate pro rata, so the campaign-side deployment must equal the
 * investor-side calls for that tranche — to the penny, not approximately. A
 * distribution must likewise equal the collections it was drawn from.
 *
 * Add --clean to undo the test release and run.
 */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import {
  AuditLog,
  Campaign,
  CampaignEntry,
  FundingApplication,
  Notification,
  Transaction,
} from '../src/server/models';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

async function main() {
  await connectToDatabase();

  console.log('--- deployments against capital calls, per tranche');
  let allAgree = true;

  for (const c of await Campaign.find({ illustrative: true }).select('_id slug name').lean()) {
    const deployments = await CampaignEntry.find({ campaign: c._id, kind: 'Deployment' })
      .sort({ tranche: 1 })
      .lean();
    if (!deployments.length) continue;

    for (const d of deployments) {
      const calls = await Transaction.aggregate<{ _id: null; total: number; n: number }>([
        {
          $match: {
            campaign: c._id,
            kind: 'Capital call',
            status: 'Settled',
            tranche: d.tranche,
          },
        },
        { $group: { _id: null, total: { $sum: '$amount' }, n: { $sum: 1 } } },
      ]);
      const called = calls[0]?.total ?? 0;
      const agrees = called === d.amount;
      if (!agrees) allAgree = false;
      console.log(
        `${c.slug.padEnd(17)} tranche ${d.tranche ?? '-'} ${d.ref.padEnd(9)} ` +
          `deployed=${money(d.amount).padEnd(9)} called=${money(called).padEnd(9)} ` +
          `across ${calls[0]?.n ?? 0} ${agrees ? 'AGREES' : 'DOES NOT AGREE'}`,
      );
    }
  }

  console.log('\n--- collections against what was distributed from them');
  for (const c of await Campaign.find({ illustrative: true }).select('_id slug').lean()) {
    const collected = await CampaignEntry.aggregate<{ _id: null; total: number; open: number }>([
      { $match: { campaign: c._id, kind: 'Collection' } },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          open: { $sum: { $cond: [{ $eq: ['$distributedAt', null] }, '$amount', 0] } },
        },
      },
    ]);
    if (!collected[0]?.total) continue;

    const out = await Transaction.aggregate<{ _id: string; total: number }>([
      {
        $match: {
          campaign: c._id,
          kind: { $in: ['Principal repayment', 'Investor earnings'] },
          status: 'Settled',
        },
      },
      { $group: { _id: '$kind', total: { $sum: '$amount' } } },
    ]);
    const paid = out.reduce((n, o) => n + o.total, 0);
    const distributed = collected[0].total - collected[0].open;
    const agrees = paid === distributed;
    if (!agrees) allAgree = false;
    console.log(
      `${c.slug.padEnd(17)} collected=${money(collected[0].total).padEnd(10)} ` +
        `distributed=${money(distributed).padEnd(10)} paid out=${money(paid).padEnd(10)} ` +
        `awaiting=${money(collected[0].open).padEnd(9)} ${agrees ? 'AGREES' : 'DOES NOT AGREE'}`,
    );
  }

  console.log('\n--- tranche schedules sum to what was approved');
  for (const a of await FundingApplication.find({ status: 'Approved' }).lean()) {
    const sum = (a.tranches ?? []).reduce((n, t) => n + (t.amount ?? 0), 0);
    const agrees = sum === a.amountApproved;
    if (!agrees) allAgree = false;
    console.log(
      `${a.ref} approved=${money(a.amountApproved ?? 0).padEnd(10)} ` +
        `tranches=[${(a.tranches ?? []).map((t) => t.amount)}] ` +
        `states=[${(a.tranches ?? []).map((t) => t.state)}] ${agrees ? 'SUMS' : 'DOES NOT SUM'}`,
    );
  }

  console.log(`\n${allAgree ? 'Every ledger pair agrees.' : 'SOMETHING DISAGREES - see above.'}`);

  if (process.argv.includes('--clean')) {
    const sphere = await Campaign.findOne({ slug: 'sphere-of-kings' }).select('_id').lean();

    // Undo the test release of tranche 3 and anything a test run produced.
    const calls = await Transaction.deleteMany({
      campaign: sphere?._id,
      kind: 'Capital call',
      tranche: 3,
    });
    const deploys = await CampaignEntry.deleteMany({
      campaign: sphere?._id,
      kind: 'Deployment',
      tranche: 3,
    });
    await FundingApplication.updateOne(
      { campaign: sphere?._id },
      { $set: { 'tranches.2.state': 'Held' } },
    );
    const notes = await Notification.deleteMany({ title: { $regex: '^Tranche 3' } });
    const audit = await AuditLog.deleteMany({ kind: { $in: ['funding.release', 'funding.hold'] } });

    const again = await Transaction.aggregate<{ _id: null; total: number }>([
      { $match: { campaign: sphere?._id, kind: 'Capital call', status: 'Settled' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    await Campaign.updateOne({ _id: sphere?._id }, { $set: { deployed: again[0]?.total ?? 0 } });

    console.log(
      `\ncleaned: ${calls.deletedCount} calls, ${deploys.deletedCount} deployments, ` +
        `${notes.deletedCount} notifications, ${audit.deletedCount} audit entries; ` +
        `tranche 3 back to Held, campaign deployed=${money(again[0]?.total ?? 0)}`,
    );
  }

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
