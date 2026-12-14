/** Reads back what Phase 2 wrote, and removes the throwaway test account. */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import { User } from '../src/server/models';

async function main() {
  await connectToDatabase();

  const removed = await User.deleteOne({ email: 'phase2.investor@example.com' });
  console.log('test account removed:', removed.deletedCount);

  const users = await User.find()
    .select('email role verification name organisation country bio lastSignInAt')
    .lean();
  for (const u of users) {
    console.log(
      `${u.email.padEnd(30)} ${u.role.padEnd(9)} ${u.verification.padEnd(10)} ` +
        `name="${u.name}" org="${u.organisation}" signedIn=${u.lastSignInAt ? 'yes' : 'no'}`,
    );
  }

  const leaked = await User.find().lean();
  console.log('passwordHash selectable by default:', 'passwordHash' in (leaked[0] ?? {}));

  await mongoose.disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
