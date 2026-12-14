import type { Metadata } from 'next';
import { DeploymentView } from '@/views/investor/PortfolioViews';
import { getDeployment } from '@/server/records';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Capital deployment' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('investor', '/investor/deployment');
  return <DeploymentView summary={await getDeployment(user.id)} />;
}
