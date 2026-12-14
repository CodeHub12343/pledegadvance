import type { Metadata } from 'next';
import { AdminAuditView } from '@/views/admin/PlatformViews';
import { getAuditLog } from '@/server/admin-platform';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Audit log' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  await requirePageUser('admin', '/admin/audit');
  return <AdminAuditView summary={await getAuditLog()} />;
}
