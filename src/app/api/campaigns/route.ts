import { ok, readPaging, route, type Paged } from '@/server/api';
import { getMarketplaceStats, listPublicCampaigns } from '@/server/campaigns';
import type { Campaign } from '@/data/campaigns';

/**
 * The public campaign list.
 *
 * `/campaigns` renders server-side and needs none of this, but the same list
 * is what the investor opportunity screens and anything outside the app read,
 * so the filter, search and sort here follow exactly what that page does.
 */
export const dynamic = 'force-dynamic';

export const GET = route(async (req: Request) => {
  const url = new URL(req.url);
  const filter = url.searchParams.get('filter') ?? 'All campaigns';
  const query = (url.searchParams.get('q') ?? '').trim().toLowerCase();
  const sort = url.searchParams.get('sort') ?? 'closing';
  const { page, perPage, skip } = readPaging(url, 4);

  const all = await listPublicCampaigns();

  const matched = all.filter((c) => {
    const matchesFilter =
      filter === 'All campaigns' || c.category === filter || c.status === filter;
    const matchesQuery =
      !query || c.name.toLowerCase().includes(query) || c.blurb.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });

  const sorted = [...matched];
  if (sort === 'closing') {
    sorted.sort((a, b) => (a.daysToClose ?? 999) - (b.daysToClose ?? 999));
  } else if (sort === 'capital') {
    sorted.sort((a, b) => (b.capitalRequested ?? 0) - (a.capitalRequested ?? 0));
  } else {
    const funded = (c: Campaign) => (c.goal ? c.pledged / c.goal : 0);
    sorted.sort((a, b) => funded(b) - funded(a));
  }

  const body: Paged<Campaign> & { stats: Awaited<ReturnType<typeof getMarketplaceStats>> } = {
    items: sorted.slice(skip, skip + perPage),
    page,
    perPage,
    total: sorted.length,
    pages: Math.max(1, Math.ceil(sorted.length / perPage)),
    stats: await getMarketplaceStats(),
  };

  return ok(body);
});
