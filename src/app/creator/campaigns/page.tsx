import type { Metadata } from 'next';
import { MyCampaignsView } from '@/views/creator/MyCampaignsView';
import { getCreatorOverview } from '@/server/creator';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'My campaigns' };

/** Portal pages read the signed-in creator's own records, never a cache. */
export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('creator', '/creator/campaigns');
  const { campaigns, metrics } = await getCreatorOverview(user.id);
  return <MyCampaignsView campaigns={campaigns} metrics={metrics} />;
}
