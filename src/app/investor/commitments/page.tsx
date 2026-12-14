import type { Metadata } from 'next';
import { CommitmentsView } from '@/views/investor/PortfolioViews';
import { listCommitments } from '@/server/records';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Commitments' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('investor', '/investor/commitments');
  return <CommitmentsView rows={await listCommitments(user.id)} />;
}
