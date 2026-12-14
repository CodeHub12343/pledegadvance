import type { Metadata } from 'next';
import { AdminApplicationsView } from '@/views/admin/ReviewViews';
import { listFundingApplications } from '@/server/admin';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Funding applications' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  await requirePageUser('admin', '/admin/applications');
  return <AdminApplicationsView summary={await listFundingApplications()} />;
}
