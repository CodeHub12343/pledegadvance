import type { Metadata } from 'next';
import { FundingView } from '@/views/creator/FundingView';
import { getFundingSummary } from '@/server/funding';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Funding activity' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('creator', '/creator/funding');
  const funding = await getFundingSummary(user.id);
  return <FundingView funding={funding} />;
}
