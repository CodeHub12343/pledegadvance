import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PartnershipTrackView } from '@/views/PartnershipTrackView';
import { getTrackDetail, trackDetails } from '@/data/partnership-details';

export function generateStaticParams() {
  return trackDetails.map((d) => ({ slug: d.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const found = getTrackDetail(params.slug);
  if (!found) return { title: 'Partnership track not found' };
  return { title: found.track.name, description: found.detail.lede };
}

export default function PartnershipTrackPage({ params }: { params: { slug: string } }) {
  const found = getTrackDetail(params.slug);
  if (!found) notFound();
  return <PartnershipTrackView track={found.track} detail={found.detail} />;
}
