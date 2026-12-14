import { z } from 'zod';
import { ok, parseBody, route } from '@/server/api';
import { Notification } from '@/server/models';
import { requireApiUser } from '@/server/session';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  const user = await requireApiUser();
  const items = await Notification.find({ user: user.id }).sort({ createdAt: -1 }).limit(100).lean();
  return ok({
    unread: items.filter((n) => !n.read).length,
    items: items.map((n) => ({
      id: String(n._id),
      kind: n.kind,
      tone: n.tone,
      title: n.title,
      body: n.body,
      href: n.href,
      read: n.read,
      at: new Date(n.createdAt).toISOString(),
    })),
  });
});

/** Marks one notification read, or all of them. */
export const PATCH = route(async (req: Request) => {
  const user = await requireApiUser();
  const body = await parseBody(
    req,
    z.object({ id: z.string().trim().optional(), all: z.boolean().optional() }),
  );

  const filter = body.all ? { user: user.id } : { user: user.id, _id: body.id };
  const result = await Notification.updateMany(filter, { $set: { read: true } });

  const unread = await Notification.countDocuments({ user: user.id, read: false });
  return ok({ marked: result.modifiedCount, unread });
});
