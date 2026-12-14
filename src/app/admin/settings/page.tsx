import type { Metadata } from 'next';
import { AdminSettingsView } from '@/views/admin/PlatformViews';
import { getSettings } from '@/server/admin-platform';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Platform settings' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  await requirePageUser('admin', '/admin/settings');
  return <AdminSettingsView summary={await getSettings()} />;
}
