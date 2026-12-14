import type { Metadata } from 'next';
import { AdminDocumentsView } from '@/views/admin/CapitalViews';
import { listAllDocuments } from '@/server/admin-capital';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Document administration' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  await requirePageUser('admin', '/admin/documents');
  return <AdminDocumentsView summary={await listAllDocuments()} />;
}
