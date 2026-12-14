import type { Metadata } from 'next';
import { AdminReportsView } from '@/views/admin/PlatformViews';
import { getReports, type ReportPeriod } from '@/server/admin-platform';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Reports' };

export const dynamic = 'force-dynamic';

const PERIODS = ['30d', 'quarter', 'year'] as const;

export default async function Page({
  searchParams,
}: {
  searchParams?: { period?: string };
}) {
  await requirePageUser('admin', '/admin/reports');
  /* An unknown period falls back to the quarter rather than erroring. */
  const asked = searchParams?.period as ReportPeriod | undefined;
  const period = asked && PERIODS.includes(asked) ? asked : 'quarter';
  return <AdminReportsView summary={await getReports(period)} />;
}
