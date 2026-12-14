import type { Metadata } from 'next';
import { CreatorNotificationsView } from '@/views/creator/AccountViews';
import { listNotes } from '@/server/inbox';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Notifications' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('creator', '/creator/notifications');
  const notes = await listNotes(user.id);
  return <CreatorNotificationsView notes={notes} />;
}
