import type { Metadata } from 'next';
import { AdminInvestorsView } from '@/views/admin/PeopleViews';
import { listInvestors } from '@/server/admin';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Investor management' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  await requirePageUser('admin', '/admin/investors');
  return <AdminInvestorsView list={await listInvestors()} />;
}
