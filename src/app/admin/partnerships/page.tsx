import type { Metadata } from 'next';
import { AdminPartnershipsView } from '@/views/admin/ReviewViews';
import { countOpenEnquiries, listPartnershipApplications } from '@/server/admin';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Partnership applications' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  await requirePageUser('admin', '/admin/partnerships');
  const [list, enquiries] = await Promise.all([
    listPartnershipApplications(),
    countOpenEnquiries(),
  ]);
  return <AdminPartnershipsView list={list} enquiries={enquiries} />;
}
