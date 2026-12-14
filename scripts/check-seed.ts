/** Reads back what the seed wrote. Run with: npx tsx scripts/check-seed.ts */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import { AuditLog, Campaign, PlatformSetting, User } from '../src/server/models';
import { DEMO_ADMIN } from './demo-accounts';

async function main() {
  await connectToDatabase();
  const [users, campaigns, settings, audit] = await Promise.all([
    User.find().select('email role verification').lean(),
    Campaign.find().select('slug status committed deployed photo owner').lean(),
    PlatformSetting.find().select('key value approved').lean(),
    AuditLog.countDocuments(),
  ]);
  console.log('users     ', users.map((u) => `${u.email} (${u.role})`).join(', '));
  console.log('campaigns ', campaigns.length, campaigns.map((c) => c.slug).join(', '));
  console.log('withPhoto ', campaigns.filter((c) => c.photo).length);
  console.log('owned     ', campaigns.filter((c) => c.owner).length);
  console.log('settings  ', settings.length, 'approved:', settings.filter((s) => s.approved).length);
  console.log('audit     ', audit);
  const hash = await User.findOne({ email: DEMO_ADMIN }).select('+passwordHash').lean();
  console.log('hashed    ', Boolean(hash?.passwordHash) && hash!.passwordHash.startsWith('$2'));
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
