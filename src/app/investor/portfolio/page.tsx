import type { Metadata } from 'next';
import { PortfolioView } from '@/views/investor/PortfolioViews';
import { getInvestorOverview, listPositions } from '@/server/investor';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'My investments' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('investor', '/investor/portfolio');
  const [overview, holdings] = await Promise.all([
    getInvestorOverview(user.id),
    listPositions(user.id),
  ]);
  return (
    <PortfolioView
      holdings={holdings}
      capitalStates={overview.capitalStates}
      committed={overview.committed}
      deployed={overview.deployed}
    />
  );
}
