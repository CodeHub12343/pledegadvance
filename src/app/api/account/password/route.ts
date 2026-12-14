import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { HttpError, ok, parseBody, route } from '@/server/api';
import { recordAction } from '@/server/audit';
import { User } from '@/server/models';
import { requireApiUser } from '@/server/session';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

const schema = z.object({
  current: z.string().min(1, 'Enter your current password.'),
  next: z
    .string()
    .min(12, 'Use at least 12 characters.')
    .regex(/\d/, 'Include at least one number.')
    .regex(/[^A-Za-z0-9]/, 'Include at least one symbol.'),
});

export const POST = route(async (req: Request) => {
  const session = await requireApiUser();
  const body = await parseBody(req, schema);

  const user = await User.findById(session.id).select('+passwordHash').lean();
  if (!user || !(await bcrypt.compare(body.current, user.passwordHash))) {
    throw new HttpError(400, 'invalid', 'Some fields need attention.', {
      current: 'That is not your current password.',
    });
  }

  if (await bcrypt.compare(body.next, user.passwordHash)) {
    throw new HttpError(400, 'invalid', 'Some fields need attention.', {
      next: 'Choose a password you have not used here before.',
    });
  }

  await User.updateOne(
    { _id: session.id },
    { $set: { passwordHash: await bcrypt.hash(body.next, 12) } },
  );

  /*
   * That a password changed is recorded; neither password is. The entry
   * carries no before or after value at all, because the only values here are
   * the two secrets, and an audit trail that stores them would be worse than
   * no trail. "When did my password change, and was it me?" is the question
   * this answers.
   */
  await recordAction({
    actor: session.email,
    actorUser: session.id,
    action: 'Changed their password',
    kind: 'user.password',
    subject: session.email,
  });

  return ok({ changed: true });
});
