import type { Campaign } from '@/data/campaigns';
import { moneyCompact } from '@/lib/format';
import { connectToDatabase } from './db';
import { Campaign as CampaignModel, type CampaignDoc } from './models';

/**
 * Reads for the public marketplace.
 *
 * Everything here returns the plain `Campaign` shape the views already take,
 * so a page can swap a static import for a database read without the view
 * changing at all. Mongo's own fields (_id, timestamps) are dropped: they are
 * not serializable across the server/client boundary and no screen wants them.
 */

type Lean = CampaignDoc & { _id: unknown };

/**
 * What the public may see. A draft belongs to its creator alone until they
 * submit it, so every public read carries this.
 */
const PUBLIC = { draft: { $ne: true } } as const;

export function toCampaign(doc: Lean): Campaign {
  return {
    slug: doc.slug,
    name: doc.name,
    category: doc.category,
    status: doc.status,
    blurb: doc.blurb ?? '',
    story: doc.story ?? '',
    pledged: doc.pledged ?? 0,
    goal: doc.goal,
    capitalRequested: doc.capitalRequested ?? null,
    committed: doc.committed ?? 0,
    deployed: doc.deployed ?? 0,
    investorCount: doc.investorCount ?? 0,
    daysToClose: doc.daysToClose ?? null,
    closesLabel: doc.closesLabel ?? '',
    kickstarterUrl: doc.kickstarterUrl ?? '',
    photoLabel: doc.photoLabel ?? 'Campaign photo',
    tint: doc.tint,
    tintText: doc.tintText,
    ...(doc.photo ? { photo: doc.photo } : {}),
    ...(doc.photoAlt ? { photoAlt: doc.photoAlt } : {}),
    ...(doc.featured ? { featured: true } : {}),
    ...(doc.creator ? { creator: doc.creator } : {}),
    ...(doc.quote ? { quote: doc.quote } : {}),
    ...(doc.spend?.length ? { spend: doc.spend.map((s) => ({ label: s.label, amount: s.amount })) } : {}),
    ...(doc.documents?.length
      ? { documents: doc.documents.map((d) => ({ name: d.name, status: d.status })) }
      : {}),
  };
}

/**
 * Campaigns the public may see.
 *
 * 'In review' is included because the listing shows it as a state — but a
 * campaign under review releases no documentation, which the detail page
 * already says. Featured first, then by how much capital is committed.
 */
export async function listPublicCampaigns(): Promise<Campaign[]> {
  await connectToDatabase();
  const docs = await CampaignModel.find(PUBLIC)
    .sort({ featured: -1, committed: -1, name: 1 })
    .lean<Lean[]>();
  return docs.map(toCampaign);
}

export async function getPublicCampaign(slug: string): Promise<Campaign | null> {
  await connectToDatabase();
  const doc = await CampaignModel.findOne({ slug, ...PUBLIC }).lean<Lean | null>();
  return doc ? toCampaign(doc) : null;
}

/** Just the slugs, for generateStaticParams. */
export async function listCampaignSlugs(): Promise<string[]> {
  await connectToDatabase();
  const docs = await CampaignModel.find(PUBLIC).select('slug').lean<{ slug: string }[]>();
  return docs.map((d) => d.slug);
}

export type MarketplaceStats = {
  live: number;
  syndicating: number;
  capitalSought: string;
  committedToDate: string;
};

/**
 * Counted from the database rather than stored.
 *
 * A stored total drifts from what the listing shows the moment a campaign is
 * added or closed, and the one thing a marketplace figure has to be is a
 * description of the list beneath it.
 */
export async function getMarketplaceStats(): Promise<MarketplaceStats> {
  await connectToDatabase();

  const [counts] = await CampaignModel.aggregate<{
    live: number;
    syndicating: number;
    capitalSought: number;
    committed: number;
  }>([
    { $match: PUBLIC },
    {
      $group: {
        _id: null,
        live: { $sum: { $cond: [{ $in: ['$status', ['Syndication open', 'Funded', 'Repaying']] }, 1, 0] } },
        syndicating: { $sum: { $cond: [{ $eq: ['$status', 'Syndication open'] }, 1, 0] } },
        capitalSought: { $sum: { $ifNull: ['$capitalRequested', 0] } },
        committed: { $sum: { $ifNull: ['$committed', 0] } },
      },
    },
  ]);

  return {
    live: counts?.live ?? 0,
    syndicating: counts?.syndicating ?? 0,
    capitalSought: moneyCompact(counts?.capitalSought ?? 0),
    committedToDate: moneyCompact(counts?.committed ?? 0),
  };
}
