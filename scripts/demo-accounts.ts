/**
 * Who the demo accounts are, and how to tell one from a real account.
 *
 * They live on `demo.invalid` on purpose. RFC 2606 reserves `.invalid` so no
 * such domain can ever be registered, which gives us two things:
 *
 *   1. A demo account can never collide with a real one. `pledgeadvance.com`
 *      is a working domain — an administrator could plausibly be
 *      admin@pledgeadvance.com, so seeding that address risked overwriting a
 *      real account, or leaving a real-looking one with a demo password.
 *   2. Finding them is a single query. `isDemoAccount` below is the whole
 *      test, and it does not depend on a flag somebody might forget to set.
 *
 * No password is written here. The seed generates a fresh one per account per
 * run and writes it to a git-ignored file — see `scripts/credentials.ts`.
 */

/** Every demo address ends in this. Never a real domain. */
export const DEMO_DOMAIN = 'demo.invalid';

/** True for an address the seed created and `npm run demo:remove` deletes. */
export function isDemoAccount(email: string): boolean {
  return email.toLowerCase().endsWith(`@${DEMO_DOMAIN}`);
}

/** A Mongo filter matching every demo account, and nothing else. */
export const demoAccountFilter = { email: { $regex: `@${DEMO_DOMAIN}$`, $options: 'i' } };

export type SeedUser = {
  email: string;
  name: string;
  role: 'creator' | 'investor' | 'partner' | 'admin';
  organisation: string;
  verification: 'unverified' | 'pending' | 'verified' | 'rejected';
};

/** The three accounts the portals are demonstrated with. */
export const seedUsers: SeedUser[] = [
  {
    email: `admin@${DEMO_DOMAIN}`,
    name: 'Platform administrator',
    role: 'admin',
    organisation: 'PledgeAdvance',
    verification: 'verified',
  },
  {
    email: `creator@${DEMO_DOMAIN}`,
    name: 'Sphere of Kings',
    role: 'creator',
    organisation: 'Sphere of Kings Ltd',
    verification: 'verified',
  },
  {
    email: `investor@${DEMO_DOMAIN}`,
    name: 'Rabbit Capital',
    role: 'investor',
    organisation: 'Rabbit Capital',
    verification: 'verified',
  },
];

/**
 * A syndicate of one is not a syndicate, and the screens have always spoken of
 * four participants on the featured campaign — so the other investors are real
 * accounts, and the figures the campaign records are the sum of what they hold.
 */
export const coInvestors: SeedUser[] = ['B', 'C', 'D', 'E', 'F'].map((letter) => ({
  email: `investor-${letter.toLowerCase()}@${DEMO_DOMAIN}`,
  name: `Investor ${letter}`,
  role: 'investor' as const,
  organisation: '',
  verification: 'verified' as const,
}));

/** Named for readability at the call sites that look one up. */
export const DEMO_ADMIN = seedUsers[0].email;
export const DEMO_CREATOR = seedUsers[1].email;
export const DEMO_INVESTOR = seedUsers[2].email;

/**
 * The addresses earlier versions of the seed used, on the real domain.
 *
 * Kept only so `npm run demo:remove` can clear a database that was seeded
 * before this changed. Nothing creates these any more.
 */
export const legacyDemoEmails = [
  'admin@pledgeadvance.com',
  'creator@pledgeadvance.com',
  'investor@pledgeadvance.com',
  ...['b', 'c', 'd', 'e', 'f'].map((l) => `investor-${l}@pledgeadvance.com`),
];
