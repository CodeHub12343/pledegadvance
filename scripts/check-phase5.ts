/** Reads back Phase 5 records. Add --clean to remove the test ones. */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import { Campaign, MarketingPlan } from '../src/server/models';

const TEST = ['wizard-test-campaign', 'draft-only-campaign', 'draft-two'];

async function main() {
  await connectToDatabase();

  for (const c of await Campaign.find().sort({ createdAt: 1 }).lean()) {
    console.log(
      `${c.slug.padEnd(24)} ${String(c.status).padEnd(17)} draft=${c.draft ? 'yes' : 'no '} ` +
        `owner=${c.owner ? 'set' : '-  '} goal=${c.goal} spend=${c.spend?.length ?? 0}`,
    );
  }
  for (const p of await MarketingPlan.find().sort({ version: 1 }).lean()) {
    console.log(`plan v${p.version} ${String(p.status).padEnd(11)} channels=${p.channels?.length ?? 0} total=${(p.channels ?? []).reduce((n, c) => n + c.budget, 0)}`);
  }

  if (process.argv.includes('--clean')) {
    const ids = await Campaign.find({ slug: { $in: TEST } }).select('_id').lean();
    const plans = await MarketingPlan.deleteMany({ campaign: { $in: ids.map((i) => i._id) } });
    const campaigns = await Campaign.deleteMany({ slug: { $in: TEST } });
    const testPlans = await MarketingPlan.deleteMany({});
    console.log(
      `cleaned: ${campaigns.deletedCount} campaigns, ${plans.deletedCount + testPlans.deletedCount} plans`,
    );
  }

  await mongoose.disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
