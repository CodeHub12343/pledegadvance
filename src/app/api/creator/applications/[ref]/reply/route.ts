import { z } from 'zod';
import { conflict, notFound, ok, parseBody, route } from '@/server/api';
import { FundingApplication } from '@/server/models';
import { requireApiUser } from '@/server/session';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

const schema = z.object({
  text: z.string().trim().min(4, 'Write a line or two for the review team.').max(4000),
});

/** Adds the creator's reply to an application's thread. */
export const POST = route(async (req: Request, ctx: { params: { ref: string } }) => {
  const user = await requireApiUser('creator');
  const body = await parseBody(req, schema);

  const application = await FundingApplication.findOne({ ref: ctx.params.ref.toUpperCase() });
  if (!application) throw notFound('No application with that reference.');
  // An application is only ever readable by the creator who filed it.
  if (String(application.creator) !== user.id) throw notFound('No application with that reference.');
  if (['Declined', 'Withdrawn'].includes(application.status)) {
    throw conflict('That application is closed. Start a new one to reopen the conversation.');
  }

  const at = new Date();
  application.thread.push({ who: user.name, admin: false, text: body.text, at });
  await application.save();

  return ok({ who: user.name, admin: false, text: body.text, at: at.toISOString() }, { status: 201 });
});
