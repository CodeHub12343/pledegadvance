import type { Metadata } from 'next';
import { InvestorDocumentsView } from '@/views/investor/RecordsViews';
import { listInvestorDocuments } from '@/server/records';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Documents' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('investor', '/investor/documents');
  return <InvestorDocumentsView docs={await listInvestorDocuments(user.id)} />;
}
