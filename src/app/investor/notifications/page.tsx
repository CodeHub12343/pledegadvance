import type { Metadata } from 'next';
import { InvestorNotificationsView } from '@/views/investor/RecordsViews';
import { listInvestorNotes } from '@/server/records';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Notifications' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('investor', '/investor/notifications');
  return <InvestorNotificationsView notes={await listInvestorNotes(user.id)} />;
}
