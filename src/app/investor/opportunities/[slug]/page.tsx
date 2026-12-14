import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OpportunityDetailView } from '@/views/investor/OpportunityDetailView';
import { getOpportunity } from '@/server/investor';
import { requirePageUser } from '@/server/session';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const opportunity = await getOpportunity(params.slug);
  if (!opportunity) return { title: 'Opportunity not found' };
  return {
    title: `${opportunity.campaign.name} · opportunity`,
    description: opportunity.campaign.blurb,
  };
}

export default async function Page({ params }: { params: { slug: string } }) {
  const user = await requirePageUser('investor', `/investor/opportunities/${params.slug}`);
  const opportunity = await getOpportunity(params.slug, user.id);
  if (!opportunity) notFound();

  return (
    <OpportunityDetailView
      campaign={opportunity.campaign}
      syndicate={opportunity.syndicate}
      documents={opportunity.documents}
      interest={opportunity.interest}
    />
  );
}
