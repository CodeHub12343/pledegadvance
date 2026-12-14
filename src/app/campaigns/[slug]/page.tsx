import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CampaignDetailView } from '@/views/CampaignDetailView';
import { getPublicCampaign, listCampaignSlugs } from '@/server/campaigns';

export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await listCampaignSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const campaign = await getPublicCampaign(params.slug);
  if (!campaign) return { title: 'Campaign not found' };
  return { title: campaign.name, description: campaign.blurb };
}

export default async function CampaignPage({ params }: { params: { slug: string } }) {
  const campaign = await getPublicCampaign(params.slug);
  if (!campaign) notFound();
  return <CampaignDetailView campaign={campaign} />;
}
