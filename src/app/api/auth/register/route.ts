import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { conflict, ok, parseBody, route } from '@/server/api';
import { recordAction } from '@/server/audit';
import { HOME_FOR_ROLE } from '@/server/auth';
import { User } from '@/server/models';
import { autoVerifyOnSignup } from '@/lib/signup';

/** Matches the hint under the password field on /register. */
const password = z
  .string()
  .min(12, 'Use at least 12 characters.')
  .regex(/\d/, 'Include at least one number.')
  .regex(/[^A-Za-z0-9]/, 'Include at least one symbol.');

const schema = z.object({
  role: z.enum(['creator', 'investor', 'partner']),
  name: z.string().trim().min(1, 'Tell us your name.'),
  organisation: z.string().trim().optional().default(''),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password,
  terms: z.literal(true, {
    errorMap: () => ({ message: 'Accept the terms to continue.' }),
  }),
});

export const POST = route(async (req: Request) => {
  const body = await parseBody(req, schema);

  const existing = await User.findOne({ email: body.email }).select('_id').lean();
  if (existing) {
    throw conflict('An account already exists for that email address.');
  }

  /*
   * Identity verification is normally a separate step an administrator
   * performs; registering does not grant it. The flag skips that, and is
   * recorded below so the grant is never mistaken for a decision somebody made.
   */
  const user = await User.create({
    email: body.email,
    name: body.name,
    organisation: body.organisation,
    role: body.role,
    passwordHash: await bcrypt.hash(body.password, 12),
    verification: autoVerifyOnSignup ? 'verified' : 'unverified',
    verifiedAt: autoVerifyOnSignup ? new Date() : null,
  });

  /*
   * An account appearing is an event somebody may need to account for later,
   * and the administrator who sees it in the users list did not create it. The
   * actor is the new account itself: nobody else acted.
   */
  await recordAction({
    actor: user.email,
    actorUser: String(user._id),
    action: `Registered as ${user.role}`,
    kind: 'user.register',
    subject: user.email,
    after: {
      role: user.role,
      verification: user.verification,
      // Who granted it. 'Automatic on signup' is not a person, and the log
      // should not read as though one looked at this account.
      verifiedBy: autoVerifyOnSignup ? 'Automatic on signup' : null,
    },
  });

  return ok(
    {
      id: String(user._id),
      email: user.email,
      role: user.role,
      verification: user.verification,
      autoVerified: autoVerifyOnSignup,
      home: HOME_FOR_ROLE[body.role],
    },
    { status: 201 },
  );
});
