import type { Metadata } from 'next';
import { AdminFundingView } from '@/views/admin/CapitalViews';
import { getFundingDetail } from '@/server/admin-capital';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Funding administration' };

export const dynamic = 'force-dynamic';

export default async function Page({
  searchParams,
}: {
  searchParams?: { campaign?: string };
}) {
  await requirePageUser('admin', '/admin/funding');
  return <AdminFundingView summary={await getFundingDetail(searchParams?.campaign)} />;
}
