import type { Metadata } from 'next';
import { AdminSharkReadyView } from '@/views/admin/ReviewViews';
import { listBlueprintRequests } from '@/server/admin';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Shark Ready requests' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  await requirePageUser('admin', '/admin/shark-ready');
  return <AdminSharkReadyView list={await listBlueprintRequests()} />;
}
