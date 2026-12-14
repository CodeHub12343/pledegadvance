import type { Metadata } from 'next';
import { CreatorPortalView } from '@/views/CreatorPortalView';
import { getCreatorDashboard, getCreatorOverview } from '@/server/creator';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = {
  title: 'Creator portal',
  description:
    'Submit campaigns, apply for marketing capital, manage investment documentation and track funding releases and obligations.',
};

export const dynamic = 'force-dynamic';

export default async function CreatorPage() {
  const user = await requirePageUser('creator', '/creator');
  const { focus, metrics } = await getCreatorOverview(user.id);
  const dash = await getCreatorDashboard(user.id, focus);
  return <CreatorPortalView campaign={focus} metrics={metrics} dash={dash} />;
}
