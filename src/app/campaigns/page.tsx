import type { Metadata } from 'next';
import { CampaignsView } from '@/views/CampaignsView';
import { getMarketplaceStats, listPublicCampaigns } from '@/server/campaigns';

export const metadata: Metadata = {
  title: 'Explore campaigns',
  description:
    'Search and filter crowdfunding campaigns seeking marketing capital, with funding progress, capital requested and documentation status.',
};

/**
 * Prerendered and refreshed every minute. The listing does not need to be
 * current to the second, and a static page is what a marketplace index should
 * serve to a visitor who has not signed in.
 */
export const revalidate = 60;

export default async function CampaignsPage() {
  const [campaigns, stats] = await Promise.all([listPublicCampaigns(), getMarketplaceStats()]);
  return <CampaignsView campaigns={campaigns} stats={stats} />;
}
