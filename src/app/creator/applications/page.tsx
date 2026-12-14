import type { Metadata } from 'next';
import { ApplicationsView } from '@/views/creator/ApplicationsView';
import { listApplications } from '@/server/funding';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Funding applications' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('creator', '/creator/applications');
  const applications = await listApplications(user.id);
  return <ApplicationsView applications={applications} />;
}
