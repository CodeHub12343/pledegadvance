/**
 * Reads back what an administrative decision wrote.
 *
 * A decision is only real if the figure, the audit entry and what the creator
 * was told all exist and agree. Add --clean to undo the test approval.
 */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import {
  AuditLog,
  BlueprintRequest,
  Campaign,
  FundingApplication,
  Message,
  Notification,
  PartnershipApplication,
  User,
} from '../src/server/models';

async function main() {
  await connectToDatabase();

  console.log('--- review queue');
  for (const c of await Campaign.find({ reviewState: { $ne: 'Not submitted' } })
    .sort({ slug: 1 })
    .lean()) {
    const app = await FundingApplication.findOne({ campaign: c._id }).lean();
    const tranches = app?.tranches?.map((t) => t.amount) ?? [];
    const sum = tranches.reduce((n, a) => n + (a ?? 0), 0);
    console.log(
      `${c.slug.padEnd(18)} ${String(c.reviewState).padEnd(22)} status=${String(c.status).padEnd(18)} ` +
        `owner=${c.owner ? 'yes' : 'NO'} requested=${c.capitalRequested ?? 0} ` +
        `approved=${app?.amountApproved ?? '—'} tranches=[${tranches}] ` +
        `${app?.amountApproved ? (sum === app.amountApproved ? 'sums' : 'DOES NOT SUM') : ''}`,
    );
  }

  console.log('\n--- audit, most recent first');
  for (const a of await AuditLog.find().sort({ at: -1 }).limit(6).lean()) {
    console.log(`${a.ref} ${String(a.kind).padEnd(20)} ${a.actor.padEnd(28)} ${a.action}`);
  }

  console.log('\n--- what the creator was told');
  for (const n of await Notification.find({ kind: 'Review' }).sort({ createdAt: -1 }).limit(3).lean()) {
    console.log(`note: ${n.title} — ${n.body.slice(0, 70)}`);
  }
  for (const m of await Message.find({ thread: /^review:/ }).lean()) {
    console.log(`message: ${m.thread} — ${m.text.slice(0, 70)}`);
  }

  console.log('\n--- references');
  const withRef = await User.countDocuments({ ref: { $ne: '' } });
  console.log(`users with a reference: ${withRef} of ${await User.countDocuments()}`);
  console.log(`partnership applications: ${await PartnershipApplication.countDocuments()}`);
  console.log(`blueprint requests: ${await BlueprintRequest.countDocuments()}`);

  if (process.argv.includes('--clean')) {
    /*
     * Puts the queue back where the seed leaves it: campaign-03 is the one
     * campaign genuinely awaiting a first review, and the test decisions on it
     * are removed along with what they told the creator.
     */
    const campaign = await Campaign.findOne({ slug: 'campaign-03' }).select('_id').lean();
    await FundingApplication.deleteMany({ campaign: campaign?._id });
    await Campaign.updateOne(
      { slug: 'campaign-03' },
      {
        $set: {
          reviewState: 'Submitted',
          reviewNotes: '',
          status: 'In review',
          reviewedAt: null,
          reviewedBy: null,
        },
      },
    );
    const notes = await Notification.deleteMany({ kind: 'Review', title: /Campaign review/ });
    const messages = await Message.deleteMany({ thread: 'review:campaign-03' });
    const audit = await AuditLog.deleteMany({ subject: { $in: ['campaign-03', 'campaign-06'] } });
    console.log(
      `\ncleaned: campaign-03 back to Submitted, ${notes.deletedCount} notifications, ` +
        `${messages.deletedCount} messages, ${audit.deletedCount} audit entries`,
    );
  }

  await mongoose.disconnect();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
