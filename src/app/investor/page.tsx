import type { Metadata } from 'next';
import { InvestorPortalView } from '@/views/InvestorPortalView';
import { getInvestorOverview, listPositions } from '@/server/investor';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Investor portal' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('investor', '/investor');
  const [overview, holdings] = await Promise.all([
    getInvestorOverview(user.id),
    listPositions(user.id),
  ]);
  return <InvestorPortalView overview={overview} holdings={holdings} />;
}
