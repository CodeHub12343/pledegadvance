/** Reads back the Phase 4 submissions. Add --clean to remove the test records. */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import { ContactMessage, PartnershipApplication } from '../src/server/models';

async function main() {
  await connectToDatabase();

  for (const m of await ContactMessage.find().sort({ createdAt: 1 }).lean()) {
    console.log(
      `${m.ref} ${m.subject.padEnd(12)} ${m.status.padEnd(6)} ${m.email} org="${m.organisation}" consent=${m.consent} len=${m.message.length}`,
    );
  }
  for (const a of await PartnershipApplication.find().sort({ createdAt: 1 }).lean()) {
    const details = a.details instanceof Map ? Object.fromEntries(a.details) : a.details;
    console.log(
      `${a.ref} ${a.track.padEnd(22)} ${a.layout.padEnd(11)} ${a.status.padEnd(9)} ${a.email} details=${JSON.stringify(details)}`,
    );
  }

  if (process.argv.includes('--clean')) {
    const m = await ContactMessage.deleteMany({ email: { $regex: 'example\\.(com|org)$' } });
    const a = await PartnershipApplication.deleteMany({ email: { $regex: 'example(fund)?\\.(com|org)$' } });
    console.log(`cleaned: ${m.deletedCount} messages, ${a.deletedCount} applications`);
  }

  await mongoose.disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
