import { ok, route } from '@/server/api';
import { DocumentFile, FundingApplication, Message, Notification } from '@/server/models';
import { getSessionUser } from '@/server/session';

export const dynamic = 'force-dynamic';

/**
 * The counts the portal sidebar shows.
 *
 * One request for the whole shell, so every portal page costs the same two
 * round trips rather than one per badge. Signed out returns zeroes instead of
 * a 401: the shell asks on every page, and an error there is noise.
 */
export const GET = route(async () => {
  const user = await getSessionUser();
  if (!user) return ok({ Messages: 0, Notifications: 0 });

  const [messages, notifications, documents, applications] = await Promise.all([
    Message.countDocuments({ to: user.id, read: false }),
    Notification.countDocuments({ user: user.id, read: false }),
    user.role === 'creator'
      ? DocumentFile.countDocuments({ owner: user.id, status: 'In review' })
      : 0,
    user.role === 'creator'
      ? FundingApplication.countDocuments({
          creator: user.id,
          status: { $in: ['Submitted', 'In review'] },
        })
      : 0,
  ]);

  return ok({
    Messages: messages,
    Notifications: notifications,
    'Investment documents': documents,
    'Funding applications': applications,
  });
});
