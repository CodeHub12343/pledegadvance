import type { Metadata } from 'next';
import { AddCampaignView } from '@/views/creator/AddCampaignView';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Add campaign' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  await requirePageUser('creator', '/creator/campaigns/new');
  return <AddCampaignView />;
}
