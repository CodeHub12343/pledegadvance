/**
 * Create a real administrator, on any database including a live one.
 *
 * This is the path the seed deliberately does not offer. The seed loads
 * illustrative data and refuses to touch a database in use; this does one
 * thing — makes one account, with a password nobody else has seen.
 *
 *   npm run admin:create -- you@yourdomain.com "Your Name"
 *
 * The password is generated here and written to a git-ignored file. Pass
 * --password-stdin to supply your own instead, so it never reaches a file:
 *
 *   echo '<password>' | npm run admin:create -- you@yourdomain.com --password-stdin
 *
 * It will not overwrite an existing account. Re-running against one that
 * exists reports what is there and changes nothing — promoting somebody to
 * administrator is a decision for the admin screen, which records who made it.
 */
import './load-env';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/server/db';
import { User } from '../src/server/models';
import { nextRef } from '../src/server/refs';
import { isDemoAccount } from './demo-accounts';
import { ADMIN_CREDENTIALS_FILE, generatePassword } from './credentials';
import { writeFile, chmod } from 'node:fs/promises';

function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => (data += chunk));
    process.stdin.on('end', () => resolve(data.trim()));
    process.stdin.on('error', reject);
  });
}

/** Deliberately permissive — the point is to catch a typo, not to validate. */
function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function main() {
  const args = process.argv.slice(2).filter((a) => a !== '--');
  const fromStdin = args.includes('--password-stdin');
  const positional = args.filter((a) => !a.startsWith('--'));
  const [email, ...nameParts] = positional;

  if (!email) {
    console.error(
      'Usage: npm run admin:create -- <email> [name] [--password-stdin]\n' +
        '  Creates one administrator account. Does not modify an existing account.',
    );
    process.exit(1);
  }

  if (!looksLikeEmail(email)) {
    console.error(`"${email}" does not look like an email address.`);
    process.exit(1);
  }

  if (isDemoAccount(email)) {
    console.error(
      `${email} is on the demo domain, which cannot receive mail.\n` +
        '  Use a real address — an administrator who cannot be contacted cannot\n' +
        '  recover the account, and there is no password reset yet.',
    );
    process.exit(1);
  }

  let password = '';
  if (fromStdin) {
    password = await readStdin();
    if (password.length < 12) {
      console.error('That password is shorter than 12 characters, which the app itself rejects.');
      process.exit(1);
    }
  } else {
    password = generatePassword();
  }

  await connectToDatabase();
  console.log(`connected to ${mongoose.connection.name}`);

  const existing = await User.findOne({ email: email.toLowerCase() })
    .select('email role active verification')
    .lean();

  if (existing) {
    console.log(
      `\n${existing.email} already exists — role "${existing.role}", ` +
        `${existing.active ? 'active' : 'suspended'}, ${existing.verification}.\n` +
        '  Nothing was changed. Change a role from /admin/users, which records who did it.',
    );
    await mongoose.disconnect();
    return;
  }

  const name = nameParts.join(' ').trim() || 'Platform administrator';
  const passwordHash = await bcrypt.hash(password, 12);

  await User.create({
    ref: await nextRef('USR'),
    email: email.toLowerCase(),
    passwordHash,
    name,
    role: 'admin',
    organisation: 'PledgeAdvance',
    verification: 'verified',
    verifiedAt: new Date(),
    active: true,
  });

  console.log(`\nCreated administrator ${email.toLowerCase()} ("${name}").`);

  if (fromStdin) {
    console.log('Password was read from stdin and has not been written anywhere.');
  } else {
    await writeFile(
      ADMIN_CREDENTIALS_FILE,
      [
        'PledgeAdvance — administrator sign-in',
        `Generated ${new Date().toISOString()}`,
        '',
        `  admin     ${email.toLowerCase()}`,
        `            ${password}`,
        '',
        'Sign in, change this password in the portal, then delete this file.',
        'There is no password reset yet, so losing it means losing the account.',
        '',
      ].join('\n'),
      'utf8',
    );
    await chmod(ADMIN_CREDENTIALS_FILE, 0o600).catch(() => undefined);
    console.log(`Password written to ${ADMIN_CREDENTIALS_FILE} — read it, then delete the file.`);
  }

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
