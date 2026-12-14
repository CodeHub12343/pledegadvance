import { z } from 'zod';
import { badRequest, ok, parseBody, route } from '@/server/api';
import { recordAction } from '@/server/audit';
import { User } from '@/server/models';
import { requireApiUser } from '@/server/session';

/*
 * Reads the signed-in user, so it can never be prerendered.
 */
export const dynamic = 'force-dynamic';

/**
 * The account preferences that something actually acts on.
 *
 * `alertOnDocumentDownload` is honoured by the file route, which notifies the
 * owner when somebody else reads one of their documents. It is kept apart from
 * the profile save because a checkbox toggles on its own, with no form to
 * submit, and the profile save requires a name and an email that a preference
 * change does not carry.
 *
 * The second-factor checkbox is deliberately not here. Nothing enforces a
 * second factor, so storing the preference would record a security measure
 * that does not exist; the screen says so instead.
 */
const schema = z.object({
  alertOnDocumentDownload: z.boolean(),
});

export const PATCH = route(async (req: Request) => {
  const session = await requireApiUser();
  const body = await parseBody(req, schema);

  const before = await User.findById(session.id).select('alertOnDocumentDownload').lean();
  if (!before) throw badRequest('That account no longer exists.');

  if (before.alertOnDocumentDownload === body.alertOnDocumentDownload) {
    return ok({ saved: true, ...body, changed: false });
  }

  await User.updateOne({ _id: session.id }, { $set: body });

  await recordAction({
    actor: session.email,
    actorUser: session.id,
    action: `Document download alerts ${body.alertOnDocumentDownload ? 'on' : 'off'}`,
    kind: 'user.preference',
    subject: session.email,
    before: { alertOnDocumentDownload: before.alertOnDocumentDownload },
    after: body,
  });

  return ok({ saved: true, ...body, changed: true });
});
