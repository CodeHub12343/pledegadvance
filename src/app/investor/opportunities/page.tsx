import type { Metadata } from 'next';
import { OpportunitiesView } from '@/views/investor/OpportunitiesView';
import { listOpportunities } from '@/server/investor';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Explore opportunities' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('investor', '/investor/opportunities');
  const listings = await listOpportunities(user.id);
  return <OpportunitiesView listings={listings} />;
}
