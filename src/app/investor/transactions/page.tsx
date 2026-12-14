import type { Metadata } from 'next';
import { TransactionsView } from '@/views/investor/RecordsViews';
import { listTransactions } from '@/server/records';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Transactions' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('investor', '/investor/transactions');
  return <TransactionsView summary={await listTransactions(user.id)} />;
}
