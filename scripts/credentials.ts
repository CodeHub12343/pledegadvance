/**
 * Generating demo passwords, and writing them somewhere other than the repo.
 *
 * The seed used to hash a literal — `PledgeAdvance!2026` — which meant the
 * administrator's password was published in the repository. Anyone who could
 * read the source could sign in as an administrator on any database the seed
 * had touched.
 *
 * Now each account gets its own password, generated per run, and they are
 * written to a git-ignored file rather than printed where a terminal, a CI log
 * or a screen recording would keep them. The console gets the path, not the
 * secrets.
 */
import { randomBytes } from 'node:crypto';
import { writeFile, chmod, access } from 'node:fs/promises';
import { resolve } from 'node:path';

/** Where the seed's demo passwords are written. Git-ignored; see .gitignore. */
export const CREDENTIALS_FILE = resolve(process.cwd(), '.seed-credentials.txt');

/**
 * Where `admin:create` writes, kept separate from the seed's file.
 *
 * One file for both would mean creating an administrator silently destroys
 * the demo sign-ins, or the reverse — and with no password reset in the app,
 * a clobbered file is a locked-out account.
 */
export const ADMIN_CREDENTIALS_FILE = resolve(process.cwd(), '.admin-credentials.txt');

/**
 * A password with enough entropy that guessing it is not a strategy.
 *
 * 24 bytes base64url is ~144 bits. Deliberately not "memorable": these are
 * meant to be copied once from the file, not typed from memory or shared.
 */
export function generatePassword(): string {
  return randomBytes(24).toString('base64url');
}

export type IssuedCredential = {
  email: string;
  role: string;
  /** The password, when this run created the account. */
  password?: string;
  /** Set when the account already existed and kept the password it had. */
  kept?: boolean;
};

/**
 * Write the run's sign-ins to the git-ignored file.
 *
 * Accounts that already existed are listed without a password, because the
 * seed does not reset one — an upsert sets the hash only on insert, so a
 * password somebody changed is never silently replaced.
 */
export async function writeCredentials(issued: IssuedCredential[]): Promise<string> {
  const created = issued.filter((c) => c.password);
  const kept = issued.filter((c) => !c.password);

  /*
   * A run that created nothing must not overwrite the file.
   *
   * Re-running the seed leaves every password alone, so rewriting the file
   * with a list of accounts and no passwords would throw away the only copy
   * of credentials that still work — and there is no password reset to
   * recover them with. Nothing created, nothing written.
   */
  if (!created.length) {
    const exists = await access(CREDENTIALS_FILE).then(
      () => true,
      () => false,
    );
    if (exists) return CREDENTIALS_FILE;
  }

  const lines = [
    'PledgeAdvance — demo sign-ins',
    `Generated ${new Date().toISOString()}`,
    '',
    'These are demonstration accounts on demo.invalid, a reserved domain that',
    'cannot receive mail. They are not real users. Delete them before this',
    'database serves anybody:  npm run demo:remove',
    '',
  ];

  if (created.length) {
    lines.push('Created by this run:', '');
    for (const c of created) {
      lines.push(`  ${c.role.padEnd(9)} ${c.email}`);
      lines.push(`  ${' '.repeat(9)} ${c.password}`);
      lines.push('');
    }
  }

  if (kept.length) {
    lines.push(
      'Already existed, password unchanged:',
      '',
      ...kept.map((c) => `  ${c.role.padEnd(9)} ${c.email}`),
      '',
      'Re-running the seed never resets a password. To get fresh ones, delete',
      'the accounts first:  npm run demo:remove',
      '',
    );
  }

  await writeFile(CREDENTIALS_FILE, lines.join('\n'), 'utf8');
  // Best effort on Windows, where POSIX modes are largely advisory.
  await chmod(CREDENTIALS_FILE, 0o600).catch(() => undefined);
  return CREDENTIALS_FILE;
}
