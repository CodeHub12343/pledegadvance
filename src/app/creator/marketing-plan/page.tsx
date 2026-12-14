import type { Metadata } from 'next';
import { MarketingPlanView } from '@/views/creator/MarketingPlanView';
import { getCurrentPlan } from '@/server/creator';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Marketing plan' };

export const dynamic = 'force-dynamic';

export default async function Page({
  searchParams,
}: {
  searchParams: { campaign?: string };
}) {
  const user = await requirePageUser('creator', '/creator/marketing-plan');
  const plan = await getCurrentPlan(user.id, searchParams.campaign);
  return <MarketingPlanView plan={plan} />;
}
