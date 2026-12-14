/**
 * Refusing to seed a database that real people use.
 *
 * Illustrative data is for development. Loading it into a live database would
 * create verified accounts nobody registered, campaigns nobody filed and a
 * ledger nobody transacted — and, worst of all, an administrator account whose
 * password is sitting in a file beside the repository.
 *
 * Two checks, because each catches what the other misses:
 *
 *   NODE_ENV says what the operator intended. It is the cheap check, and it is
 *   absent or wrong often enough that it cannot be the only one.
 *
 *   The data itself says what is actually there. A real account or a
 *   creator-filed campaign in the target database is evidence that somebody is
 *   using it, whatever the environment claims. This is the check that catches
 *   the real mistake: a `.env.local` still pointing at production.
 */
import { Campaign, User } from '../src/server/models';
import { demoAccountFilter, isDemoAccount } from './demo-accounts';

export class SeedRefused extends Error {}

type Found = { realUsers: number; realCampaigns: number; sample: string[] };

/** What is in the target database that the seed did not put there. */
async function findRealData(): Promise<Found> {
  const [users, realCampaigns] = await Promise.all([
    User.find({ $nor: [demoAccountFilter] })
      .select('email')
      .limit(5)
      .lean(),
    // The seed marks everything it writes `illustrative: true`.
    Campaign.countDocuments({ illustrative: { $ne: true } }),
  ]);

  const realUsers = await User.countDocuments({ $nor: [demoAccountFilter] });

  return {
    realUsers,
    realCampaigns,
    sample: users.map((u) => u.email).filter((e) => !isDemoAccount(e)),
  };
}

/**
 * Throws unless this database is safe to load illustrative data into.
 *
 * `--force` overrides the data check, for the one legitimate case: a
 * development database that happens to hold accounts you registered yourself
 * while testing. It does not override the NODE_ENV check, because there is no
 * version of "seed the production database" that is correct.
 */
export async function refuseIfProduction(options: { force: boolean; action: string }): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new SeedRefused(
      `NODE_ENV is "production", so ${options.action} will not run.\n` +
        '  Illustrative data does not belong in a live database. To create a\n' +
        '  real administrator instead, use:  npm run admin:create -- <email>',
    );
  }

  const found = await findRealData();
  if (found.realUsers === 0 && found.realCampaigns === 0) return;

  if (options.force) {
    console.warn(
      `! This database holds ${found.realUsers} account(s) and ${found.realCampaigns} campaign(s) ` +
        'the seed did not create.\n  --force given, continuing. Demo records are upserted; ' +
        'nothing else is touched.',
    );
    return;
  }

  const who = found.sample.length ? `\n  For example: ${found.sample.join(', ')}` : '';
  throw new SeedRefused(
    `This database already holds data the seed did not create:\n` +
      `    ${found.realUsers} account(s) outside the demo domain\n` +
      `    ${found.realCampaigns} campaign(s) not marked illustrative${who}\n\n` +
      `  That looks like a database somebody is using, so ${options.action} stopped.\n` +
      '  Check MONGODB_URI in .env.local points where you think it does.\n' +
      '  If this really is your development database, re-run with --force.',
  );
}
