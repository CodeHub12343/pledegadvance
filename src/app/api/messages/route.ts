import { z } from 'zod';
import { ok, parseBody, route } from '@/server/api';
import { Message } from '@/server/models';
import { requireApiUser } from '@/server/session';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  const user = await requireApiUser();
  const items = await Message.find({ to: user.id }).sort({ createdAt: -1 }).limit(100).lean();
  return ok({
    unread: items.filter((m) => !m.read).length,
    items: items.map((m) => ({
      id: String(m._id),
      from: m.fromLabel,
      subject: m.subject,
      text: m.text,
      read: m.read,
      at: new Date(m.createdAt).toISOString(),
    })),
  });
});

export const PATCH = route(async (req: Request) => {
  const user = await requireApiUser();
  const body = await parseBody(
    req,
    z.object({ id: z.string().trim().optional(), all: z.boolean().optional() }),
  );

  const filter = body.all ? { to: user.id } : { to: user.id, _id: body.id };
  const result = await Message.updateMany(filter, { $set: { read: true } });

  const unread = await Message.countDocuments({ to: user.id, read: false });
  return ok({ marked: result.modifiedCount, unread });
});
