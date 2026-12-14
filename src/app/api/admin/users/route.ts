import { z } from 'zod';
import { badRequest, conflict, forbidden, notFound, ok, parseBody, route } from '@/server/api';
import { requireApiUser } from '@/server/session';
import { recordAction } from '@/server/audit';
import { listUsers } from '@/server/admin';
import { Notification, User, USER_ROLES, VERIFICATION_STATES } from '@/server/models';
import { notify } from '@/server/notify';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  await requireApiUser('admin');
  return ok(await listUsers());
});

const patchSchema = z.object({
  id: z.string().trim().min(1, 'Which account?'),
  role: z.enum(USER_ROLES).optional(),
  verification: z.enum(VERIFICATION_STATES).optional(),
  suspended: z.boolean().optional(),
});

/** Changes one account's role, verification state or suspension. */
/**
 * What the account is told, per field.
 *
 * Worded as a statement of fact with no reason given: the reason is an
 * administrator's note and may not be the account holder's business, and
 * inventing one here would put words in that administrator's mouth.
 */
const NOTICE_FOR: Record<string, (value: unknown) => { title: string; body: string } | null> = {
  verification: (v) =>
    v === 'verified'
      ? { title: 'Your identity is verified', body: 'Verification is complete on your account.' }
      : {
          title: 'Your verification was withdrawn',
          body: 'Your account is no longer marked as verified. An administrator can tell you what is needed.',
        },
  role: (v) => ({
    title: 'Your account type changed',
    body: `This account is now a ${String(v)} account. What you can reach has changed with it.`,
  }),
  active: (v) =>
    v
      ? { title: 'Your account was restored', body: 'You can sign in and use the portal again.' }
      : {
          title: 'Your account was suspended',
          body: 'Access is suspended. An administrator can tell you what is needed to restore it.',
        },
};

export const PATCH = route(async (req: Request) => {
  const admin = await requireApiUser('admin');
  const body = await parseBody(req, patchSchema);

  const target = await User.findById(body.id).select('name email role verification active');
  if (!target) throw notFound('No account with that id.');

  const isSelf = String(target._id) === admin.id;

  /*
   * An administrator may not demote or suspend themselves. Not because it
   * would be wrong in principle, but because it is how a platform ends up
   * with nobody who can administer it — and the person doing it is the one
   * who would then be unable to undo it.
   */
  if (isSelf && body.role && body.role !== 'admin') {
    throw conflict(
      'You cannot remove your own administrator role. Ask another administrator to change it.',
    );
  }
  if (isSelf && body.suspended === true) {
    throw conflict('You cannot suspend your own account.');
  }

  /*
   * The last administrator may not be demoted or suspended by anyone, for the
   * same reason: it would leave the platform unadministrable.
   */
  if (target.role === 'admin' && (body.suspended === true || (body.role && body.role !== 'admin'))) {
    const others = await User.countDocuments({
      role: 'admin',
      active: { $ne: false },
      _id: { $ne: target._id },
    });
    if (others === 0) {
      throw conflict('This is the only active administrator. Appoint another one first.');
    }
  }

  const before = {
    role: target.role,
    verification: target.verification,
    active: target.active !== false,
  };

  if (body.role) target.role = body.role;
  if (body.verification) {
    target.verification = body.verification;
    // Verification carries a date, because re-verification is due a year on.
    target.verifiedAt = body.verification === 'verified' ? new Date() : null;
  }
  if (body.suspended !== undefined) target.active = !body.suspended;

  const after = {
    role: target.role,
    verification: target.verification,
    active: target.active !== false,
  };

  const changed = (['role', 'verification', 'active'] as const).filter(
    (k) => before[k] !== after[k],
  );
  if (changed.length === 0) throw badRequest('Nothing to change.', { id: 'No change requested.' });

  await target.save();

  await recordAction({
    actor: admin.email,
    actorUser: admin.id,
    kind: 'user.update',
    action: `${changed.map((c) => `Changed ${c}`).join(', ')} · ${target.name || target.email}`,
    subject: target.email,
    before,
    after,
  });

  /*
   * The account is told what changed about it.
   *
   * Verification, role and suspension all alter what the person can do, and
   * finding out by being refused is not an acceptable way to learn it. A
   * suspended account cannot sign in to read the notice, so the entry is for
   * when it is restored — the record of what happened is the point.
   *
   * No email is sent; nothing in this application sends one. The notice waits
   * in the portal.
   */
  const told: string[] = [];
  for (const field of changed) {
    const notice = NOTICE_FOR[field]?.(after[field]);
    if (!notice) continue;
    // `told` reports what reached the account, not what was attempted.
    const sent = await notify({
      user: target._id,
      kind: 'Account',
      title: notice.title,
      body: notice.body,
      href: '/',
    });
    if (sent) told.push(field);
  }

  /*
   * A suspended account is refused on its next request, because the session
   * re-reads the account rather than trusting a month-old token.
   */
  return ok({ id: String(target._id), ...after, changed, told });
});

export const POST = route(async () => {
  await requireApiUser('admin');
  // Inviting an account would mean sending an email, which nothing here does.
  throw forbidden('Inviting accounts by email is not built. Ask the person to register.');
});
