import type { Metadata } from 'next';
import { AdminCampaignsView } from '@/views/admin/ReviewViews';
import { getReviewQueue } from '@/server/admin';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Campaign management' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  await requirePageUser('admin', '/admin/campaigns');
  return <AdminCampaignsView summary={await getReviewQueue()} />;
}
