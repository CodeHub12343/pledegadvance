import type { Metadata } from 'next';
import { AdminDistributionsView } from '@/views/admin/CapitalViews';
import { getDistributions } from '@/server/admin-capital';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Distributions' };

export const dynamic = 'force-dynamic';

export default async function Page({
  searchParams,
}: {
  searchParams?: { campaign?: string };
}) {
  await requirePageUser('admin', '/admin/distributions');
  return <AdminDistributionsView summary={await getDistributions(searchParams?.campaign)} />;
}
