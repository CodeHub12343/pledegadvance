import type { Metadata } from 'next';
import { AdminRepaymentsView } from '@/views/admin/CapitalViews';
import { getRepayments } from '@/server/admin-capital';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Repayments' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  await requirePageUser('admin', '/admin/repayments');
  return <AdminRepaymentsView summary={await getRepayments()} />;
}
