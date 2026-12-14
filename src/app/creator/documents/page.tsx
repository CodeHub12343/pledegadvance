import type { Metadata } from 'next';
import { DocumentsView } from '@/views/creator/DocumentsView';
import { listCreatorDocuments } from '@/server/documents';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Investment documents' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('creator', '/creator/documents');
  const docs = await listCreatorDocuments(user.id);
  // Pass what is actually on file; the view decides whether to fall back.
  return <DocumentsView docs={docs} />;
}
