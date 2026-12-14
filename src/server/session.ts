import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from './auth';
import { forbidden, unauthorized } from './api';
import { connectToDatabase } from './db';
import { User, type UserRole } from './models';

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  verification: string;
};

/**
 * The signed-in user, or null. Safe to call from any server component.
 *
 * The account is re-read rather than trusted from the token. A session lasts
 * thirty days, so a token alone would keep letting in an account that has
 * since been suspended, deleted, or had its role changed — the sign-in check
 * happened once, a month ago.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  await connectToDatabase();
  const account = await User.findById(session.user.id)
    .select('email name role verification active')
    .lean()
    .catch(() => null);

  if (!account || account.active === false) return null;

  return {
    id: String(account._id),
    email: account.email,
    // The token carries the name the user may have just edited.
    name: session.user.name || account.name,
    role: account.role as UserRole,
    verification: account.verification ?? 'unverified',
  };
}

/**
 * For pages: sends the visitor to sign in when they are not allowed here, with
 * a callbackUrl so they land back on the page they asked for.
 */
export async function requirePageUser(
  role: UserRole | UserRole[],
  callbackUrl: string,
): Promise<SessionUser> {
  const user = await getSessionUser();
  const allowed = Array.isArray(role) ? role : [role];
  if (!user) redirect(`/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  if (!allowed.includes(user.role)) redirect(`/signin?denied=1`);
  return user;
}

/** For route handlers: throws, so `route()` turns it into a 401 or 403. */
export async function requireApiUser(role?: UserRole | UserRole[]): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw unauthorized();
  if (role) {
    const allowed = Array.isArray(role) ? role : [role];
    if (!allowed.includes(user.role)) throw forbidden();
  }
  return user;
}
