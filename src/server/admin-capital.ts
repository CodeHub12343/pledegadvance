import { connectToDatabase } from './db';
import { ledgerByCampaign, ledgerForCampaign, totalsOf } from './ledger';
import {
  Campaign,
  CampaignEntry,
  Commitment,
  DocumentFile,
  FundingApplication,
  PlatformSetting,
  Transaction,
  User,
} from './models';
import { money } from '@/lib/format';

const SHORT: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' };
const day = (d?: Date | null) => (d ? new Date(d).toLocaleDateString('en-GB', SHORT) : '—');

/** What a <Badge> accepts. 'muted' is deliberately absent — it has none. */
export type Tone = 'gold' | 'success' | 'royal' | 'danger' | 'neutral' | 'warning';

/** The ledger table's own tone prop, which does have a muted row. */
export type LedgerTone = 'gold' | 'success' | 'royal' | 'danger' | 'muted';

/* ------------------------------------------------------------------ */
/* Platform capital, the four states                                   */
/* ------------------------------------------------------------------ */

/**
 * The four capital states across every campaign.
 *
 * Committed is what investors signed for; the other three are summed from the
 * ledger. They are never added together — a single "balance" across the four
 * would double-count the same money at different stages of its life.
 */
export async function platformCapital() {
  await connectToDatabase();

  const [committedRows, ledger] = await Promise.all([
    Commitment.aggregate<{ _id: null; total: number; campaigns: unknown[] }>([
      { $match: { status: { $ne: 'Pending decision' } } },
      { $group: { _id: null, total: { $sum: '$committed' }, campaigns: { $addToSet: '$campaign' } } },
    ]),
    Transaction.aggregate<{ _id: string; total: number }>([
      { $match: { status: 'Settled' } },
      { $group: { _id: '$kind', total: { $sum: '$amount' } } },
    ]),
  ]);

  const byKind = new Map(ledger.map((r) => [r._id, r.total]));
  return {
    committed: committedRows[0]?.total ?? 0,
    campaigns: committedRows[0]?.campaigns?.length ?? 0,
    deployed: byKind.get('Capital call') ?? 0,
    repaid: byKind.get('Principal repayment') ?? 0,
    earnings: byKind.get('Investor earnings') ?? 0,
  };
}

/* ------------------------------------------------------------------ */
/* Funding administration                                             */
/* ------------------------------------------------------------------ */

export type FundingTranche = {
  no: number;
  name: string;
  note: string;
  amount: number;
  status: string;
  releasable: boolean;
};

export type FundingParticipant = { label: string; share: number; color: string };

export type FundingDetail = {
  slug: string;
  name: string;
  applicationRef: string | null;
  approved: number;
  committed: number;
  deployed: number;
  held: number;
  tranches: FundingTranche[];
  participants: FundingParticipant[];
  /*
   * The platform defaults that applied, not terms stored against this
   * campaign: there is no per-campaign terms record, so the screen shows
   * these read-only and says so rather than offering a save that would
   * write nowhere.
   */
  terms: { label: string; value: string; approved: boolean }[];
  /*
   * This campaign's own settlement figures, for the waterfall beside the
   * detail — which showed five fixed amounts on whichever campaign was
   * selected.
   */
  collected: number;
  repaid: number;
  earnings: number;
};

export type FundingSummary = {
  capital: Awaited<ReturnType<typeof platformCapital>>;
  choices: { slug: string; name: string }[];
  detail: FundingDetail | null;
};

/* The syndicate bar's colours, in the order participants are listed. */
const SHARE_COLOURS = ['gold400', 'royal500', 'success500', 'ink400', 'warning500', 'danger500'];

/**
 * One campaign's funding position, with its tranche schedule and syndicate.
 *
 * Held is the approved capital that is neither released nor scheduled: a
 * tranche an administrator has deliberately stopped. It is reported on its own
 * because it is the figure a creator will ask about.
 */
export async function getFundingDetail(slug?: string): Promise<FundingSummary> {
  await connectToDatabase();

  const [capital, approvedApps] = await Promise.all([
    platformCapital(),
    FundingApplication.find({ status: 'Approved' }).sort({ createdAt: -1 }).lean(),
  ]);

  const campaigns = await Campaign.find({
    _id: { $in: approvedApps.map((a) => a.campaign) },
  })
    .select('slug name')
    .lean();
  const named = new Map(campaigns.map((c) => [String(c._id), c]));

  const choices = approvedApps
    .map((a) => named.get(String(a.campaign)))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((c) => ({ slug: c.slug, name: c.name }));

  const chosen = choices.find((c) => c.slug === slug) ?? choices[0] ?? null;
  if (!chosen) return { capital, choices, detail: null };

  const campaign = await Campaign.findOne({ slug: chosen.slug }).lean();
  const application = approvedApps.find((a) => String(a.campaign) === String(campaign?._id));
  const [totals, commitments] = await Promise.all([
    ledgerForCampaign(campaign?._id),
    Commitment.find({ campaign: campaign?._id, status: { $ne: 'Pending decision' } })
      .sort({ committed: -1 })
      .lean(),
  ]);

  const investors = await User.find({ _id: { $in: commitments.map((c) => c.investor) } })
    .select('name email')
    .lean();
  const investorName = new Map(investors.map((i) => [String(i._id), i.name || 'Investor']));

  const committed = commitments.reduce((n, c) => n + c.committed, 0);
  const tranches = (application?.tranches ?? []).map((t) => ({
    no: t.no,
    name: t.label,
    note: t.holdReason || t.condition,
    amount: t.amount,
    status: t.state,
    /* Only a scheduled or held tranche can be released; a released one is done. */
    releasable: t.state === 'Scheduled' || t.state === 'Held',
  }));

  return {
    capital,
    choices,
    detail: {
      slug: chosen.slug,
      name: chosen.name,
      applicationRef: application?.ref ?? null,
      approved: application?.amountApproved ?? 0,
      committed,
      deployed: totals.deployed,
      held: tranches.filter((t) => t.status === 'Held').reduce((n, t) => n + t.amount, 0),
      tranches,
      participants: commitments.map((c, i) => ({
        label: investorName.get(String(c.investor)) ?? 'Investor',
        share: committed ? Math.round((c.committed / committed) * 1000) / 10 : 0,
        color: SHARE_COLOURS[i % SHARE_COLOURS.length],
      })),
      terms: (
        await PlatformSetting.find({
          key: { $in: ['advanceCeiling', 'earningsBand', 'deploymentTrigger', 'targetCycle'] },
        }).lean()
      ).map((t) => ({ label: t.label, value: t.value, approved: t.approved })),
      collected: (
        await CampaignEntry.find({ campaign: campaign?._id, kind: 'Collection' })
          .select('amount')
          .lean()
      ).reduce((n, e) => n + (e.amount ?? 0), 0),
      repaid: totals.repaid,
      earnings: totals.earnings,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Repayments                                                         */
/* ------------------------------------------------------------------ */

export type RepaymentRow = {
  id: string;
  campaign: string;
  slug: string;
  collected: number;
  principal: number;
  outstanding: number;
  due: string;
  state: string;
  tone: Tone;
  ref: string;
  distributable: number;
};

export type RepaymentSummary = {
  rows: RepaymentRow[];
  deployed: number;
  repaid: number;
  outstanding: number;
  shortfall: number;
};

/**
 * What each campaign owes and what has come back.
 *
 * Outstanding is deployed minus principal repaid, floored at zero: a campaign
 * cannot owe a negative amount, and a collection that exceeds principal is a
 * shortfall of nothing — the excess is earnings, which the waterfall splits.
 */
export async function getRepayments(): Promise<RepaymentSummary> {
  await connectToDatabase();

  /*
   * Every campaign that has had capital deployed, plus any with an approved
   * application that has not been drawn on yet.
   *
   * Principal is owed because capital was deployed, not because paperwork
   * exists — listing only campaigns with an application hid the outstanding
   * principal on two that had been deployed to, and the screen's "principal
   * deployed" then disagreed with the funding screen's.
   */
  const [apps, deployedTo] = await Promise.all([
    FundingApplication.find({ status: 'Approved' }).lean(),
    Transaction.distinct('campaign', { kind: 'Capital call', status: 'Settled' }),
  ]);
  const campaigns = await Campaign.find({
    _id: { $in: [...apps.map((a) => a.campaign), ...deployedTo] },
  })
    .select('slug name')
    .lean();
  const ledger = await ledgerByCampaign(campaigns.map((c) => c._id));

  const collections = await CampaignEntry.aggregate<{ _id: string; total: number; undistributed: number }>([
    { $match: { kind: 'Collection' } },
    {
      $group: {
        _id: '$campaign',
        total: { $sum: '$amount' },
        undistributed: {
          $sum: { $cond: [{ $eq: ['$distributedAt', null] }, '$amount', 0] },
        },
      },
    },
  ]);
  const byCampaign = new Map(collections.map((c) => [String(c._id), c]));

  const rows: RepaymentRow[] = campaigns.map((c) => {
    const t = totalsOf(ledger, c._id);
    const col = byCampaign.get(String(c._id));
    const collected = col?.total ?? 0;
    const outstanding = Math.max(0, t.deployed - t.repaid);
    const settled = t.deployed > 0 && outstanding === 0;

    return {
      id: String(c._id),
      campaign: c.name,
      slug: c.slug,
      collected,
      principal: t.repaid,
      outstanding,
      due: collected ? `Collected ${day(col ? new Date() : null)}` : 'On collection',
      state: settled ? 'Reconciled' : t.repaid > 0 ? 'Part repaid' : 'Awaiting collection',
      tone: settled ? 'success' : t.repaid > 0 ? 'royal' : 'warning',
      ref: apps.find((a) => String(a.campaign) === String(c._id))?.ref ?? '—',
      distributable: col?.undistributed ?? 0,
    };
  });

  return {
    rows,
    deployed: rows.reduce((n, r) => n + r.principal + r.outstanding, 0),
    repaid: rows.reduce((n, r) => n + r.principal, 0),
    outstanding: rows.reduce((n, r) => n + r.outstanding, 0),
    /*
     * A shortfall is a settled campaign that collected less than it deployed.
     * An unsettled campaign has not fallen short — it has not finished.
     */
    shortfall: rows
      .filter((r) => r.state === 'Reconciled' && r.collected < r.principal)
      .reduce((n, r) => n + (r.principal - r.collected), 0),
  };
}

/* ------------------------------------------------------------------ */
/* Distributions                                                      */
/* ------------------------------------------------------------------ */

export type DistributionParticipant = {
  label: string;
  share: number;
  deployed: number;
  principal: number;
  earnings: number;
  status: string;
  tone: Tone;
};

export type DistributionSummary = {
  principal: number;
  earnings: number;
  fees: number;
  pending: number;
  campaign: { slug: string; name: string } | null;
  choices: { slug: string; name: string }[];
  participants: DistributionParticipant[];
  undistributed: number;
};

/** One campaign's participants and what each has been paid. */
export async function getDistributions(slug?: string): Promise<DistributionSummary> {
  await connectToDatabase();

  const [kinds, fees, repayments] = await Promise.all([
    Transaction.aggregate<{ _id: string; total: number }>([
      { $match: { status: 'Settled' } },
      { $group: { _id: '$kind', total: { $sum: '$amount' } } },
    ]),
    CampaignEntry.aggregate<{ _id: null; total: number }>([
      { $match: { kind: 'Service fee' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    getRepayments(),
  ]);
  const byKind = new Map(kinds.map((k) => [k._id, k.total]));

  const choices = repayments.rows.map((r) => ({ slug: r.slug, name: r.campaign }));
  const chosen = choices.find((c) => c.slug === slug) ?? choices[0] ?? null;

  let participants: DistributionParticipant[] = [];
  let undistributed = 0;
  if (chosen) {
    const campaign = await Campaign.findOne({ slug: chosen.slug }).select('_id').lean();
    const commitments = await Commitment.find({
      campaign: campaign?._id,
      status: { $ne: 'Pending decision' },
    })
      .sort({ committed: -1 })
      .lean();
    const investors = await User.find({ _id: { $in: commitments.map((c) => c.investor) } })
      .select('name')
      .lean();
    const investorName = new Map(investors.map((i) => [String(i._id), i.name || 'Investor']));

    const entries = await Transaction.aggregate<{ _id: { c: unknown; k: string }; total: number }>([
      { $match: { campaign: campaign?._id, status: 'Settled' } },
      { $group: { _id: { c: '$commitment', k: '$kind' }, total: { $sum: '$amount' } } },
    ]);
    const get = (id: unknown, kind: string) =>
      entries.find((e) => String(e._id.c) === String(id) && e._id.k === kind)?.total ?? 0;

    const committed = commitments.reduce((n, c) => n + c.committed, 0);
    participants = commitments.map((c) => {
      const deployed = get(c._id, 'Capital call');
      const principal = get(c._id, 'Principal repayment');
      return {
        label: investorName.get(String(c.investor)) ?? 'Investor',
        share: committed ? Math.round((c.committed / committed) * 1000) / 10 : 0,
        deployed,
        principal,
        earnings: get(c._id, 'Investor earnings'),
        status: principal >= deployed && deployed > 0 ? 'Settled' : principal > 0 ? 'Part paid' : 'Open',
        tone: principal >= deployed && deployed > 0 ? 'success' : principal > 0 ? 'royal' : 'neutral',
      };
    });
    undistributed = repayments.rows.find((r) => r.slug === chosen.slug)?.distributable ?? 0;
  }

  return {
    principal: byKind.get('Principal repayment') ?? 0,
    earnings: byKind.get('Investor earnings') ?? 0,
    fees: fees[0]?.total ?? 0,
    pending: repayments.rows.filter((r) => r.distributable > 0).length,
    campaign: chosen,
    choices,
    participants,
    undistributed,
  };
}

/* ------------------------------------------------------------------ */
/* The whole ledger, both sides                                       */
/* ------------------------------------------------------------------ */

export type LedgerRow = {
  date: string;
  kind: string;
  party: string;
  campaign: string;
  amount: string;
  ref: string;
  tone: LedgerTone;
};

export type AdminLedgerSummary = {
  rows: LedgerRow[];
  calls: number;
  callCount: number;
  deployed: number;
  deployedCount: number;
  collections: number;
  collectionCount: number;
  fees: number;
  feeCount: number;
};

const LEDGER_TONE: Record<string, LedgerTone> = {
  'Capital call': 'danger',
  Deployment: 'gold',
  Collection: 'muted',  // a receipt is neither a gain nor a loss
  Principal: 'success',
  Earnings: 'royal',
  'Service fee': 'royal',
  Commitment: 'muted',
};

/**
 * Both ledgers, merged in date order.
 *
 * The investor side names the investor and the campaign side names the party
 * it was with, so the one table answers "who did this money move between".
 */
export async function getAdminLedger(): Promise<AdminLedgerSummary> {
  await connectToDatabase();

  const [investorSide, campaignSide] = await Promise.all([
    Transaction.find().sort({ at: -1 }).limit(400).lean(),
    CampaignEntry.find().sort({ at: -1 }).limit(400).lean(),
  ]);

  const campaigns = await Campaign.find({
    _id: { $in: [...investorSide, ...campaignSide].map((e) => e.campaign).filter(Boolean) },
  })
    .select('name')
    .lean();
  const campaignName = new Map(campaigns.map((c) => [String(c._id), c.name]));

  const investors = await User.find({ _id: { $in: investorSide.map((t) => t.investor) } })
    .select('name')
    .lean();
  const investorName = new Map(investors.map((i) => [String(i._id), i.name || 'Investor']));

  /* The screen's filter names these 'Principal' and 'Earnings'. */
  const label = (kind: string) =>
    kind === 'Principal repayment' ? 'Principal' : kind === 'Investor earnings' ? 'Earnings' : kind;

  const rows: (LedgerRow & { sort: number })[] = [
    ...investorSide.map((t) => ({
      sort: new Date(t.at).getTime(),
      date: day(t.at),
      kind: label(t.kind),
      party: investorName.get(String(t.investor)) ?? 'Investor',
      campaign: campaignName.get(String(t.campaign)) ?? '—',
      amount: money(t.amount),
      ref: t.ref,
      tone: LEDGER_TONE[label(t.kind)] ?? 'muted',
    })),
    ...campaignSide.map((e) => ({
      sort: new Date(e.at).getTime(),
      date: day(e.at),
      kind: e.kind,
      party: e.party,
      campaign: e.campaignName || campaignName.get(String(e.campaign)) || '—',
      amount: money(e.amount),
      ref: e.ref,
      tone: LEDGER_TONE[e.kind] ?? 'muted',
    })),
  ].sort((a, b) => b.sort - a.sort);

  const sum = (list: { amount: number }[]) => list.reduce((n, x) => n + x.amount, 0);
  const calls = investorSide.filter((t) => t.kind === 'Capital call');
  const deploys = campaignSide.filter((e) => e.kind === 'Deployment');
  const cols = campaignSide.filter((e) => e.kind === 'Collection');
  const fees = campaignSide.filter((e) => e.kind === 'Service fee');

  return {
    rows: rows.map(({ sort, ...r }) => r),
    calls: sum(calls),
    callCount: calls.length,
    deployed: sum(deploys),
    deployedCount: deploys.length,
    collections: sum(cols),
    collectionCount: cols.length,
    fees: sum(fees),
    feeCount: fees.length,
  };
}

/* ------------------------------------------------------------------ */
/* Documents, every one on the platform                               */
/* ------------------------------------------------------------------ */

export type AdminDoc = {
  id: string;
  name: string;
  owner: string;
  campaign: string;
  kind: string;
  ref: string;
  state: string;
  tone: Tone;
  hasFile: boolean;
  action: 'release' | 'withhold';
};

export type AdminDocSummary = {
  rows: AdminDoc[];
  released: number;
  inReview: number;
  requested: number;
  issued: number;
};

const DOC_TONE: Record<string, Tone> = {
  Released: 'success',
  'In review': 'warning',
  Draft: 'neutral',
  Rejected: 'danger',
};

/**
 * Every document, with the state that decides who may read it.
 *
 * 'Released' is the only state an investor can see, so this screen is where a
 * document stops being the creator's private file. The action a row offers is
 * the one its state allows: a draft or a version in review can be released, a
 * released one can be withheld again, and a rejected one waits on the creator.
 */
export async function listAllDocuments(): Promise<AdminDocSummary> {
  await connectToDatabase();

  const docs = await DocumentFile.find().sort({ createdAt: -1 }).lean();
  const campaigns = await Campaign.find({ _id: { $in: docs.map((d) => d.campaign) } })
    .select('name')
    .lean();
  const campaignName = new Map(campaigns.map((c) => [String(c._id), c.name]));
  const owners = await User.find({ _id: { $in: docs.map((d) => d.owner) } })
    .select('name role')
    .lean();
  const owner = new Map(owners.map((o) => [String(o._id), o]));

  const rows: AdminDoc[] = docs.map((d) => {
    const o = owner.get(String(d.owner));
    return {
      id: String(d._id),
      name: d.version > 1 ? `${d.name} \u00b7 v${d.version}` : d.name,
      owner: o?.role === 'admin' ? 'Administration' : o?.name || 'Creator',
      campaign: campaignName.get(String(d.campaign)) ?? '\u2014',
      kind: d.kind,
      ref: d.ref,
      state: d.status,
      tone: DOC_TONE[d.status] ?? 'neutral',
      hasFile: Boolean(d.storedName),
      /* A released document can be withheld; anything else can be released. */
      action: d.status === 'Released' ? ('withhold' as const) : ('release' as const),
    };
  });

  return {
    rows,
    released: rows.filter((r) => r.state === 'Released').length,
    inReview: rows.filter((r) => r.state === 'In review').length,
    requested: rows.filter((r) => r.state === 'Rejected').length,
    issued: rows.filter((r) => r.owner === 'Administration').length,
  };
}
