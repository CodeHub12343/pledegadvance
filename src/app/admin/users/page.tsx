import type { Metadata } from 'next';
import { AdminUsersView } from '@/views/admin/PeopleViews';
import { listUsers } from '@/server/admin';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'User management' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  await requirePageUser('admin', '/admin/users');
  return <AdminUsersView data={await listUsers()} />;
}
