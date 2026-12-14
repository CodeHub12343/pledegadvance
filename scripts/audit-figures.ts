/**
 * Which figures on screen are not read from the database.
 *
 *   npm run audit:figures          (needs the app running on :3000)
 *
 * The trick is the empty database. Point this at a deployment whose database
 * holds no campaigns, commitments or transactions, and every genuine figure
 * must be zero. Anything else is a literal in the markup or a fall-back to the
 * illustrative data in src/data — in both cases a number a real user would see
 * and believe.
 *
 * It signs in as an administrator, a creator and an investor, fetches every
 * portal screen, and prints the non-zero money figures it finds. A clean run
 * prints nothing under each heading.
 *
 * Exits 1 when anything is found, so it can gate a deploy.
 */
import './load-env';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { readFile } from 'node:fs/promises';
import { connectToDatabase } from '../src/server/db';
import { User } from '../src/server/models';
import { nextRef } from '../src/server/refs';
import { ADMIN_CREDENTIALS_FILE } from './credentials';

const BASE = 'http://localhost:3000';

async function cookieFor(email: string, password: string) {
  const csrfRes = await fetch(`${BASE}/api/auth/csrf`);
  const { csrfToken } = (await csrfRes.json()) as { csrfToken: string };
  const jar = (csrfRes.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]);
  const si = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie: jar.join('; ') },
    body: new URLSearchParams({ csrfToken, email, password, callbackUrl: `${BASE}/`, json: 'true' }),
    redirect: 'manual',
  });
  const session = (si.headers.getSetCookie?.() ?? []).find((c) => c.startsWith('next-auth.session-token='));
  if (!session) throw new Error(`sign-in failed for ${email}`);
  return [...jar, session.split(';')[0]].join('; ');
}

const ROUTES: Record<string, string[]> = {
  admin: ['/admin', '/admin/users', '/admin/investors', '/admin/campaigns', '/admin/applications',
    '/admin/partnerships', '/admin/shark-ready', '/admin/funding', '/admin/repayments',
    '/admin/distributions', '/admin/transactions', '/admin/documents', '/admin/reports',
    '/admin/settings', '/admin/audit'],
  creator: ['/creator', '/creator/campaigns', '/creator/campaigns/new', '/creator/marketing-plan',
    '/creator/applications', '/creator/funding', '/creator/documents', '/creator/shark-ready',
    '/creator/messages', '/creator/notifications', '/creator/settings'],
  investor: ['/investor', '/investor/opportunities', '/investor/syndication', '/investor/portfolio',
    '/investor/commitments', '/investor/deployment', '/investor/distributions',
    '/investor/transactions', '/investor/documents', '/investor/notifications', '/investor/settings'],
  public: ['/', '/campaigns', '/how-it-works', '/for-creators', '/for-investors', '/about',
    '/partnerships', '/signin', '/register'],
};

async function main() {
  await connectToDatabase();
  const pw = 'Audit-' + Math.random().toString(36).slice(2, 12) + '!7';
  const hash = await bcrypt.hash(pw, 12);
  for (const [email, role] of [['audit-c@pledgeadvance.test', 'creator'], ['audit-i@pledgeadvance.test', 'investor']] as const) {
    await User.updateOne(
      { email },
      { $set: { name: 'Audit', role, verification: 'verified', active: true, passwordHash: hash }, $setOnInsert: { ref: await nextRef('USR') } },
      { upsert: true },
    );
  }

  const adminFile = await readFile(ADMIN_CREDENTIALS_FILE, 'utf8');
  const al = adminFile.split('\n').map((l) => l.trim());
  const adminEmail = al.find((l) => l.startsWith('admin '))?.split(/\s+/).pop() ?? '';
  const adminPw = al.find((l) => /^[A-Za-z0-9_-]{20,}$/.test(l)) ?? '';

  const cookies: Record<string, string> = {
    admin: await cookieFor(adminEmail, adminPw),
    creator: await cookieFor('audit-c@pledgeadvance.test', pw),
    investor: await cookieFor('audit-i@pledgeadvance.test', pw),
    public: '',
  };

  let totalBad = 0;
  for (const [who, routes] of Object.entries(ROUTES)) {
    console.log(`\n=== ${who.toUpperCase()} ===`);
    for (const r of routes) {
      const res = await fetch(`${BASE}${r}`, { headers: cookies[who] ? { cookie: cookies[who] } : {} });
      const html = await res.text();
      const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
      // Currency figures that are not zero.
      const found = (text.match(/\$[0-9][0-9.,]*[KM]?/g) ?? []).filter((m) => !/^\$0(\.00)?$/.test(m));
      const uniq = [...new Set(found)];
      if (uniq.length) {
        totalBad += uniq.length;
        console.log(`  ${r.padEnd(26)} ${uniq.slice(0, 10).join(' ')}${uniq.length > 10 ? ` … +${uniq.length - 10}` : ''}`);
      }
    }
  }
  console.log(
    totalBad
      ? `\n${totalBad} distinct non-zero money figures on an empty database.\n` +
          'Each one is a literal or an illustrative fall-back, not a reading.'
      : '\nEvery figure on every screen is zero. Nothing is invented.',
  );

  await User.deleteMany({ email: { $regex: '^audit-[ci]@pledgeadvance\\.test$' } });
  await mongoose.disconnect();
  if (totalBad) process.exitCode = 1;
}
main().catch(async (e) => { console.error(e); await mongoose.disconnect().catch(() => undefined); process.exit(1); });
