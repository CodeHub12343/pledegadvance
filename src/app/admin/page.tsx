import type { Metadata } from 'next';
import { AdminView } from '@/views/AdminView';
import { getAdminOverview } from '@/server/admin-platform';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = {
  title: 'Administration console',
  description:
    'Operational command centre: review queues, funding administration, capital deployment, partnership applications, configurable financial controls and audit history.',
};

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  await requirePageUser('admin', '/admin');
  return <AdminView summary={await getAdminOverview()} />;
}
