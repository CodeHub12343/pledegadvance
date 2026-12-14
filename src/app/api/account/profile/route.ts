import { z } from 'zod';
import { conflict, ok, parseBody, route } from '@/server/api';
import { recordAction } from '@/server/audit';
import { User } from '@/server/models';
import { requireApiUser } from '@/server/session';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

const schema = z.object({
  name: z.string().trim().min(1, 'A display name is required.'),
  organisation: z.string().trim().optional(),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  country: z.string().trim().optional(),
  bio: z.string().trim().max(2000, 'Keep this under 2000 characters.').optional(),
});

export const GET = route(async () => {
  const session = await requireApiUser();
  const user = await User.findById(session.id)
    .select('name email organisation country bio role verification twoFactorOnNewDevice alertOnDocumentDownload')
    .lean();
  if (!user) throw conflict('That account no longer exists.');
  return ok({ ...user, _id: undefined, id: String(user._id) });
});

export const PATCH = route(async (req: Request) => {
  const session = await requireApiUser();
  const body = await parseBody(req, schema);

  if (body.email !== session.email) {
    const taken = await User.findOne({ email: body.email, _id: { $ne: session.id } })
      .select('_id')
      .lean();
    if (taken) throw conflict('Another account already uses that email address.');
  }

  await User.updateOne({ _id: session.id }, { $set: body });

  /*
   * Only an email change is recorded, not every profile save.
   *
   * The email is the account's identity and how it is recovered, so changing
   * it is a security event. A country or a bio is not, and logging every edit
   * would bury the one entry that matters.
   */
  if (body.email !== session.email) {
    await recordAction({
      actor: session.email,
      actorUser: session.id,
      action: `Changed their email address to ${body.email}`,
      kind: 'user.email',
      subject: body.email,
      before: { email: session.email },
      after: { email: body.email },
    });
  }

  return ok({ saved: true, name: body.name, email: body.email });
});
