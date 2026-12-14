import { z } from 'zod';
import { notFound, ok, parseBody, route } from '@/server/api';
import { Message } from '@/server/models';
import { requireApiUser } from '@/server/session';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

const schema = z.object({
  thread: z.string().trim().min(1),
  text: z.string().trim().min(2, 'Write something to send.').max(4000),
});

/** Replies within a conversation the user is already part of. */
export const POST = route(async (req: Request) => {
  const user = await requireApiUser();
  const body = await parseBody(req, schema);

  /*
   * The recipient is taken from the thread, never from the request: a client
   * that could name the recipient could message any account on the platform.
   */
  const original = await Message.findOne({ thread: body.thread, to: user.id })
    .sort({ createdAt: -1 })
    .lean();
  if (!original) throw notFound('No conversation with that reference.');
  if (!original.from) throw notFound('That conversation cannot be replied to.');

  const reply = await Message.create({
    to: original.from,
    from: user.id,
    fromLabel: user.name,
    thread: body.thread,
    subject: original.subject,
    text: body.text,
    campaign: original.campaign ?? null,
    read: false,
  });

  // Reading the thread to reply to it means you have read it.
  await Message.updateMany({ thread: body.thread, to: user.id }, { $set: { read: true } });

  return ok({ id: String(reply._id), at: new Date(reply.createdAt).toISOString() }, { status: 201 });
});
