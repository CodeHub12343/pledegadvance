import { money, ratio } from '@/lib/format';
import { fileSize } from '@/lib/filesize';
import type { Campaign as DesignCampaign } from '@/data/campaigns';
import { connectToDatabase } from './db';
import { Campaign, Commitment, DocumentFile, InterestIndication, User } from './models';
import { toCampaign } from './campaigns';
import { ledgerByCommitment, ledgerForInvestor, totalsOf } from './ledger';

/** A campaign's syndicate, derived rather than stored. */
export type Syndicate = {
  slug: string;
  name: string;
  sought: number;
  committed: number;
  participants: number;
  status: 'Open' | 'Closed';
  /** This investor's own signed position, if any. */
  mine: number;
};

/**
 * Syndicate figures come from the commitments themselves.
 *
 * A stored "committed" total could drift from the commitments it summarises,
 * so it is counted from them every time instead.
 */
async function syndicateTotals(campaignIds: unknown[]) {
  const rows = await Commitment.aggregate<{
    _id: unknown;
    committed: number;
    participants: number;
  }>([
    {
      $match: {
        campaign: { $in: campaignIds },
        // Pending and cancelled positions are not capital in the syndicate.
        status: { $in: ['Signed', 'Deploying', 'Repaying', 'Settled'] },
      },
    },
    { $group: { _id: '$campaign', committed: { $sum: '$committed' }, participants: { $sum: 1 } } },
  ]);
  return new Map(rows.map((r) => [String(r._id), r]));
}

export async function listSyndicates(investorId?: string): Promise<Syndicate[]> {
  await connectToDatabase();

  const campaigns = await Campaign.find({
    draft: { $ne: true },
    capitalRequested: { $gt: 0 },
  })
    .sort({ capitalRequested: -1 })
    .lean();

  const ids = campaigns.map((c) => c._id);
  const totals = await syndicateTotals(ids);

  const mine = investorId
    ? new Map(
        (
          await Commitment.find({ investor: investorId, campaign: { $in: ids } })
            .select('campaign committed status')
            .lean()
        ).map((c) => [String(c.campaign), c]),
      )
    : new Map();

  return campaigns.map((c) => {
    const total = totals.get(String(c._id));
    const committed = total?.committed ?? 0;
    const sought = c.capitalRequested ?? 0;
    return {
      slug: c.slug,
      name: c.name,
      sought,
      committed,
      participants: total?.participants ?? 0,
      status: committed >= sought && sought > 0 ? 'Closed' : 'Open',
      mine: mine.get(String(c._id))?.committed ?? 0,
    };
  });
}

/**
 * The three documents an investor expects before committing. Completeness is
 * counted from released versions, so the figure cannot claim a document that
 * nobody can read.
 */
const EXPECTED_DOCUMENTS = ['Blueprint', 'Plan', 'Financial'] as const;

export type OpportunityListing = {
  campaign: DesignCampaign;
  syndicate: Syndicate;
  /** Percentage of the expected documents that are released. */
  documented: number;
};

export async function listOpportunities(investorId?: string): Promise<OpportunityListing[]> {
  await connectToDatabase();

  const campaigns = await Campaign.find({ draft: { $ne: true } })
    .sort({ featured: -1, capitalRequested: -1 })
    .lean();

  const ids = campaigns.map((c) => c._id);
  const [totals, released, mine] = await Promise.all([
    syndicateTotals(ids),
    DocumentFile.find({ campaign: { $in: ids }, status: 'Released' })
      .select('campaign kind')
      .lean(),
    investorId
      ? Commitment.find({ investor: investorId, campaign: { $in: ids } })
          .select('campaign committed')
          .lean()
      : [],
  ]);

  const kinds = new Map<string, Set<string>>();
  for (const d of released) {
    const key = String(d.campaign);
    kinds.set(key, (kinds.get(key) ?? new Set()).add(d.kind));
  }
  const byCampaign = new Map(mine.map((c) => [String(c.campaign), c.committed]));

  return campaigns.map((c) => {
    const key = String(c._id);
    const total = totals.get(key);
    const committed = total?.committed ?? 0;
    const sought = c.capitalRequested ?? 0;
    const have = kinds.get(key) ?? new Set();

    return {
      campaign: toCampaign(c),
      syndicate: {
        slug: c.slug,
        name: c.name,
        sought,
        committed,
        participants: total?.participants ?? 0,
        status: committed >= sought && sought > 0 ? 'Closed' : 'Open',
        mine: byCampaign.get(key) ?? 0,
      },
      documented: Math.round(
        (EXPECTED_DOCUMENTS.filter((k) => have.has(k)).length / EXPECTED_DOCUMENTS.length) * 100,
      ),
    };
  });
}

export type OpportunityDocument = {
  name: string;
  ref: string;
  status: 'Available' | 'In review' | 'Not released';
  size: string;
};

/**
 * The documentation an investor may see for a campaign.
 *
 * Only Released versions are listed as available; anything still in review is
 * named without being readable, because an investor is entitled to know what
 * exists even before it is released.
 */
export async function listOpportunityDocuments(
  campaignId: unknown,
): Promise<OpportunityDocument[]> {
  const docs = await DocumentFile.find({ campaign: campaignId })
    .sort({ name: 1, version: -1 })
    .lean();

  // One row per document name: its newest version.
  const newest = new Map<string, (typeof docs)[number]>();
  for (const d of docs) if (!newest.has(d.name)) newest.set(d.name, d);

  return [...newest.values()].map((d) => ({
    name: d.version > 1 ? `${d.name} · v${d.version}` : d.name,
    ref: d.ref,
    status:
      d.status === 'Released' ? 'Available' : d.status === 'In review' ? 'In review' : 'Not released',
    size: d.status === 'Released' ? fileSize(d.size) : '—',
  }));
}

export type Opportunity = {
  campaign: DesignCampaign;
  syndicate: Syndicate;
  documents: OpportunityDocument[];
  /** This investor's live indication, if they have one. */
  interest: { ref: string; amount: number; status: string } | null;
};

export async function getOpportunity(
  slug: string,
  investorId?: string,
): Promise<Opportunity | null> {
  await connectToDatabase();

  const doc = await Campaign.findOne({ slug, draft: { $ne: true } }).lean();
  if (!doc) return null;

  const [totals, documents, interest, mine] = await Promise.all([
    syndicateTotals([doc._id]),
    listOpportunityDocuments(doc._id),
    investorId
      ? InterestIndication.findOne({
          investor: investorId,
          campaign: doc._id,
          status: { $in: ['Recorded', 'Under review'] },
        })
          .select('ref amount status')
          .lean()
      : null,
    investorId
      ? Commitment.findOne({ investor: investorId, campaign: doc._id }).select('committed').lean()
      : null,
  ]);

  const total = totals.get(String(doc._id));
  const committed = total?.committed ?? 0;
  const sought = doc.capitalRequested ?? 0;

  return {
    campaign: toCampaign(doc),
    syndicate: {
      slug: doc.slug,
      name: doc.name,
      sought,
      committed,
      participants: total?.participants ?? 0,
      status: committed >= sought && sought > 0 ? 'Closed' : 'Open',
      mine: mine?.committed ?? 0,
    },
    documents,
    interest: interest
      ? { ref: interest.ref, amount: interest.amount, status: interest.status }
      : null,
  };
}

export type Position = {
  ref: string;
  slug: string;
  campaign: string;
  category: string;
  status: string;
  committed: string;
  deployed: string;
  repaid: string;
  earnings: string;
  share: string;
  group: 'active' | 'completed' | 'pending';
};

/** A tab on the portfolio table, from the position's own state. */
const GROUP: Record<string, Position['group']> = {
  'Pending decision': 'pending',
  Signed: 'active',
  Deploying: 'active',
  Repaying: 'active',
  Settled: 'completed',
  Cancelled: 'completed',
};

export async function listPositions(investorId: string): Promise<Position[]> {
  await connectToDatabase();

  const commitments = await Commitment.find({ investor: investorId })
    .sort({ committed: -1 })
    .lean();
  if (!commitments.length) return [];

  const [campaigns, ledger] = await Promise.all([
    Campaign.find({ _id: { $in: commitments.map((c) => c.campaign) } })
      .select('slug name category capitalRequested')
      .lean(),
    ledgerByCommitment(commitments.map((c) => c._id)),
  ]);
  const byId = new Map(campaigns.map((c) => [String(c._id), c]));

  return commitments.map((c) => {
    const campaign = byId.get(String(c.campaign));
    const sought = campaign?.capitalRequested ?? 0;
    const moved = totalsOf(ledger, c._id);
    return {
      ref: c.ref,
      slug: campaign?.slug ?? '',
      campaign: campaign?.name ?? 'Campaign',
      category: campaign?.category ?? '—',
      status: c.status ?? 'Signed',
      committed: money(c.committed ?? 0),
      deployed: money(moved.deployed),
      repaid: money(moved.repaid),
      earnings: money(moved.earnings),
      // Share of the capital the campaign asked for, not of what it raised.
      share: sought ? `${(((c.committed ?? 0) / sought) * 100).toFixed(1)}%` : '—',
      group: GROUP[c.status ?? 'Signed'] ?? 'active',
    };
  });
}

/** A syndicate still open that this investor is not in. */
export type OpenDecision = {
  slug: string;
  campaign: string;
  closes: string;
  sought: string;
};

export type Participant = {
  label: string;
  when: string;
  amount: number;
  share: number;
  called: number;
  status: string;
  color: string;
  you: boolean;
};

/** The palette the allocation bar has always used. */
const PARTICIPANT_COLOURS = ['#2E1065', '#5B21B6', '#7C3AED', '#C9961B', '#E8C77A', '#4C1D95'];

/**
 * Who else is in a syndicate.
 *
 * Co-participants are shown as Investor A, B, C — never by name or email, and
 * only to someone who is in the syndicate themselves, which is what the
 * screen means by "identities are shown to co-participants only".
 */
export async function listParticipants(
  slug: string,
  viewerId: string,
): Promise<Participant[] | null> {
  await connectToDatabase();

  const campaign = await Campaign.findOne({ slug }).select('_id capitalRequested').lean();
  if (!campaign) return null;

  const rows = await Commitment.find({
    campaign: campaign._id,
    status: { $in: ['Signed', 'Deploying', 'Repaying', 'Settled'] },
  })
    .sort({ signedAt: 1, createdAt: 1 })
    .lean();

  if (!rows.some((r) => String(r.investor) === viewerId)) return null;

  const total = rows.reduce((n, r) => n + (r.committed ?? 0), 0);
  const ledger = await ledgerByCommitment(rows.map((r) => r._id));

  return rows.map((r, i) => ({
    label: `Investor ${String.fromCharCode(65 + i)}`,
    when: r.signedAt
      ? `committed ${new Date(r.signedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}`
      : 'not yet signed',
    amount: r.committed ?? 0,
    share: total ? Number((((r.committed ?? 0) / total) * 100).toFixed(1)) : 0,
    called: totalsOf(ledger, r._id).deployed,
    status: r.status ?? 'Signed',
    color: PARTICIPANT_COLOURS[i % PARTICIPANT_COLOURS.length],
    you: String(r.investor) === viewerId,
  }));
}

export type InvestorOverview = {
  metrics: { label: string; value: string; sub: string; tone: 'ink' | 'royal' | 'danger' | 'success' }[];
  decisions: OpenDecision[];
  capitalStates: {
    state: string;
    label: string;
    value: string;
    note: string;
    tone: 'ink' | 'gold' | 'success' | 'royal';
  }[];
  committed: number;
  deployed: number;
  /** Summed from the position ledger, for the panel that showed $96,400 to all. */
  repaid: number;
  earnings: number;
  positions: number;
  /*
   * The overview drew its syndicate list and its recent distributions from the
   * illustrative records, so a new investor read four participants and three
   * payments that were not theirs. Both are the investor's own now, and an
   * account with no position gets empty lists.
   */
  syndicate: Participant[];
  recentDistributions: { date: string; campaign: string; kind: string; amount: string; tone: 'success' | 'gold'; ref: string }[];
  /** The campaign the syndicate panel names, or null when there is none. */
  syndicateName: string | null;
};

export async function getInvestorOverview(investorId: string): Promise<InvestorOverview> {
  await connectToDatabase();

  const [commitments, user, campaigns, syndicates] = await Promise.all([
    Commitment.find({ investor: investorId }).lean(),
    User.findById(investorId).select('verification verifiedAt').lean(),
    Campaign.find({ draft: { $ne: true } }).select('_id slug category closesLabel').lean(),
    listSyndicates(investorId),
  ]);

  const byId = new Map(campaigns.map((c) => [String(c._id), c]));
  // The campaign's own closing label, so two screens word it the same way.
  const closes = new Map(campaigns.map((c) => [c.slug, c.closesLabel ?? '']));

  const live = commitments.filter((c) =>
    ['Signed', 'Deploying', 'Repaying'].includes(c.status ?? ''),
  );

  /*
   * A decision pending is a syndicate still open that this investor has no
   * position in. The rail and the metric say the same thing, from the same
   * list, so they cannot disagree.
   */
  const decisions = syndicates
    .filter((s) => s.status === 'Open' && s.sought > s.committed && s.mine === 0)
    .map((s) => ({
      slug: s.slug,
      campaign: s.name,
      closes: closes.get(s.slug) || 'soon',
      sought: `${money(s.sought - s.committed)} remaining`,
    }));

  /*
   * Only signed positions are capital. A pending decision is not committed
   * money, and counting it would overstate every figure on the screen.
   */
  const signed = commitments.filter((c) =>
    ['Signed', 'Deploying', 'Repaying', 'Settled'].includes(c.status ?? ''),
  );
  const committed = signed.reduce((n, c) => n + (c.committed ?? 0), 0);
  /*
   * The ledger is asked for this investor as a whole rather than per
   * position, because only the totals are shown here.
   */
  const moved = await ledgerForInvestor(investorId);
  const deployed = moved.deployed;
  const categories = new Set(live.map((c) => byId.get(String(c.campaign))?.category).filter(Boolean));

  const soon = decisions.filter((d) => /in [1-7] day/.test(d.closes)).length;

  const reverify = user?.verifiedAt
    ? new Date(new Date(user.verifiedAt).setFullYear(new Date(user.verifiedAt).getFullYear() + 1))
    : null;

  /*
   * The syndicate panel speaks about one campaign: the investor's largest live
   * position. With none, there is nothing to name and the panel says so.
   */
  const biggest = [...syndicates].sort((a, b) => b.mine - a.mine).find((x) => x.mine > 0) ?? null;
  const syndicate = biggest ? ((await listParticipants(biggest.slug, investorId)) ?? []) : [];

  const { getDistributions } = await import('./records');
  const paid = await getDistributions(investorId);

  return {
    committed,
    deployed,
    repaid: moved.repaid,
    earnings: moved.earnings,
    positions: live.length,
    syndicate,
    syndicateName: biggest?.name ?? null,
    recentDistributions: paid.rows.slice(0, 3),
    decisions,
    metrics: [
      {
        label: 'Active positions',
        value: String(live.length),
        sub: `Across ${categories.size} categor${categories.size === 1 ? 'y' : 'ies'}`,
        tone: 'ink',
      },
      {
        label: 'Capital awaiting deployment',
        // Committed is not deployed. This is the gap between the two.
        value: money(Math.max(0, committed - deployed)),
        sub: 'Committed, not yet called',
        tone: 'royal',
      },
      {
        label: 'Decisions pending',
        value: String(decisions.length),
        sub: soon ? `${soon} close${soon === 1 ? 's' : ''} within 7 days` : 'Nothing closing soon',
        tone: 'danger',
      },
      {
        label: 'Verification',
        value: user?.verification === 'verified' ? 'Current' : 'Pending',
        sub: reverify
          ? `Re-verification due ${reverify.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`
          : 'Not yet verified',
        tone: user?.verification === 'verified' ? 'success' : 'danger',
      },
    ],
    capitalStates: [
      {
        state: '01',
        label: 'Committed',
        value: money(committed),
        note: 'Signed commitments, including capital not yet called.',
        tone: 'ink',
      },
      {
        state: '02',
        label: 'Deployed',
        value: money(deployed),
        note: 'Released to campaigns against approved milestones.',
        tone: 'gold',
      },
      {
        state: '03',
        label: 'Principal repaid',
        value: money(moved.repaid),
        note: 'Returned from collections before any earnings.',
        tone: 'success',
      },
      {
        state: '04',
        label: 'Investor earnings',
        value: money(moved.earnings),
        note: 'Recorded per agreement. Never guaranteed, never projected.',
        tone: 'royal',
      },
    ],
  };
}

export { ratio };
