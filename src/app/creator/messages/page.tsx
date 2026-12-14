import type { Metadata } from 'next';
import { CreatorMessagesView } from '@/views/creator/AccountViews';
import { listThreads } from '@/server/inbox';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Messages' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('creator', '/creator/messages');
  const conversations = await listThreads(user.id);
  return <CreatorMessagesView conversations={conversations} />;
}
