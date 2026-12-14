/**
 * Puts the platform terms back to the values the seed states, and removes the
 * audit entries a settings test produced.
 *
 * A re-seed resets an unapproved default but deliberately leaves an approved
 * term alone, so an administrator's decision is not undone by re-running the
 * seed. This puts an approved term back as well, which only a test wants.
 */
import './load-env';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import { AuditLog, PlatformSetting } from '../src/server/models';
import { platformTerms } from '../src/data/platform';

const STATED: Record<string, string> = {
  fundraisingTarget: platformTerms.fundraisingTarget,
  earningsBand: platformTerms.earningsBand,
  targetCycle: platformTerms.targetCycle,
  blueprintPrice: platformTerms.blueprintPrice,
  advanceCeiling: platformTerms.advanceCeiling,
  advanceTerm: platformTerms.advanceTerm,
  deploymentTrigger: platformTerms.deploymentTrigger,
};

async function main() {
  await connectToDatabase();

  let changed = 0;
  for (const [key, value] of Object.entries(STATED)) {
    const row = await PlatformSetting.findOne({ key });
    if (!row) continue;
    if (row.value !== value || row.approved) {
      row.value = value;
      row.approved = false;
      await row.save();
      changed += 1;
    }
  }

  const audit = await AuditLog.deleteMany({ kind: 'setting.update' });
  const docs = await AuditLog.deleteMany({ kind: 'document.release' });

  console.log(
    `reset ${changed} terms; removed ${audit.deletedCount} setting and ` +
      `${docs.deletedCount} document audit entries`,
  );
  for (const r of await PlatformSetting.find().sort({ key: 1 }).lean()) {
    console.log(`  ${r.key.padEnd(20)} ${r.value.padEnd(30)} approved=${r.approved}`);
  }

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
