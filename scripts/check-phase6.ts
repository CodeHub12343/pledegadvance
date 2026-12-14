/** Reads back Phase 6 records. Add --clean to remove the test ones. */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import {
  BlueprintRequest,
  DocumentFile,
  FundingApplication,
  Message,
  Notification,
} from '../src/server/models';
import { removeStored } from '../src/server/storage';

/** What the seed writes, so everything else is from testing. */
const SEEDED_MESSAGES = 4;

async function main() {
  await connectToDatabase();

  for (const a of await FundingApplication.find().lean()) {
    const released = (a.tranches ?? []).filter((t) => t.state === 'Released');
    console.log(
      `${a.ref} ${String(a.status).padEnd(10)} requested=${a.amountRequested} approved=${a.amountApproved} ` +
        `tranches=${a.tranches?.length ?? 0} released=${released.length} thread=${a.thread?.length ?? 0} events=${a.events?.length ?? 0}`,
    );
  }
  for (const d of await DocumentFile.find().sort({ createdAt: 1 }).lean()) {
    console.log(`${d.ref} ${d.name} v${d.version} ${d.status} ${d.size}B ${d.mimeType}`);
  }
  for (const b of await BlueprintRequest.find().lean()) {
    console.log(`${b.ref} ${b.status} ${b.contactName} paid=${Boolean(b.paymentConfirmedAt)}`);
  }
  console.log(
    `messages: ${await Message.countDocuments()} | notifications: ${await Notification.countDocuments()}`,
  );

  if (process.argv.includes('--clean')) {
    // The files on disk go with their records.
    const docs = await DocumentFile.find().select('storedName').lean();
    for (const d of docs) await removeStored(d.storedName);
    const files = await DocumentFile.deleteMany({});

    const blueprints = await BlueprintRequest.deleteMany({});

    // Keep the four seeded messages; drop replies written while testing.
    const extra = await Message.find().sort({ createdAt: 1 }).skip(SEEDED_MESSAGES).select('_id').lean();
    const messages = await Message.deleteMany({ _id: { $in: extra.map((m) => m._id) } });

    // Notifications the uploads and the request raised.
    const notes = await Notification.deleteMany({
      title: { $regex: 'submitted for review|Blueprint request' },
    });

    console.log(
      `cleaned: ${files.deletedCount} documents, ${blueprints.deletedCount} blueprint requests, ` +
        `${messages.deletedCount} messages, ${notes.deletedCount} notifications`,
    );
  }

  await mongoose.disconnect();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
