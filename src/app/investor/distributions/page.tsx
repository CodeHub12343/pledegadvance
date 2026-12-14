import type { Metadata } from 'next';
import { DistributionsView } from '@/views/investor/PortfolioViews';
import { getDistributions } from '@/server/records';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Returns and distributions' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('investor', '/investor/distributions');
  return <DistributionsView summary={await getDistributions(user.id)} />;
}
