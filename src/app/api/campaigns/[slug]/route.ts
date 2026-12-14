import { notFound, ok, route } from '@/server/api';
import { getPublicCampaign } from '@/server/campaigns';

export const dynamic = 'force-dynamic';

export const GET = route(async (_req: Request, ctx: { params: { slug: string } }) => {
  const campaign = await getPublicCampaign(ctx.params.slug);
  if (!campaign) throw notFound('No campaign with that address.');
  return ok(campaign);
});
