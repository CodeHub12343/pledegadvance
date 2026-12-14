import type { Metadata } from 'next';
import { HomeView } from '@/views/HomeView';
import { getMarketplaceStats, listPublicCampaigns } from '@/server/campaigns';

export const metadata: Metadata = {
  title: 'PledgeAdvance · Reach your goal. Raise your potential.',
  description:
    'A crowdfunding finance marketplace connecting campaign creators with investors who finance marketing capital during the campaign window.',
};

export const revalidate = 60;

export default async function HomePage() {
  const [campaigns, stats] = await Promise.all([listPublicCampaigns(), getMarketplaceStats()]);
  return <HomeView campaigns={campaigns} stats={stats} />;
}
