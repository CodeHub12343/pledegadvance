import type { Metadata } from 'next';
import { AdminTransactionsView } from '@/views/admin/CapitalViews';
import { getAdminLedger } from '@/server/admin-capital';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Transaction ledger' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  await requirePageUser('admin', '/admin/transactions');
  return <AdminTransactionsView summary={await getAdminLedger()} />;
}
