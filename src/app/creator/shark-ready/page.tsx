import type { Metadata } from 'next';
import { SharkReadyView } from '@/views/creator/SharkReadyView';
import { BlueprintRequest } from '@/server/models';
import { listCreatorCampaigns } from '@/server/creator';
import { connectToDatabase } from '@/server/db';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Shark Ready blueprint' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('creator', '/creator/shark-ready');
  await connectToDatabase();

  const [campaigns, open] = await Promise.all([
    listCreatorCampaigns(user.id),
    BlueprintRequest.findOne({
      creator: user.id,
      status: { $in: ['Requested', 'Awaiting payment', 'Paid', 'In production'] },
    })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  return (
    <SharkReadyView
      campaignOptions={campaigns.map((c) => ({ slug: c.slug, name: c.name }))}
      existing={
        open ? { ref: open.ref, status: open.status, campaignName: open.campaignName ?? '' } : null
      }
    />
  );
}
