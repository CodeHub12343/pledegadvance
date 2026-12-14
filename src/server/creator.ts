import type { Campaign } from '@/data/campaigns';
import { money, moneyCompact, ratio } from '@/lib/format';
import { connectToDatabase } from './db';
import { Campaign as CampaignModel, MarketingPlan, type MarketingPlanDoc } from './models';

/** A creator's campaign, plus the fields only they see. */
export type CreatorCampaign = Campaign & {
  draft: boolean;
  submittedAt: string | null;
};

type Lean = Record<string, any> & { _id: unknown };

function toCreatorCampaign(doc: Lean): CreatorCampaign {
  return {
    slug: doc.slug,
    name: doc.name,
    category: doc.category,
    status: doc.status,
    blurb: doc.blurb ?? '',
    story: doc.story ?? '',
    pledged: doc.pledged ?? 0,
    goal: doc.goal ?? 0,
    capitalRequested: doc.capitalRequested ?? null,
    committed: doc.committed ?? 0,
    deployed: doc.deployed ?? 0,
    investorCount: doc.investorCount ?? 0,
    daysToClose: doc.daysToClose ?? null,
    closesLabel: doc.closesLabel ?? '',
    kickstarterUrl: doc.kickstarterUrl ?? '',
    photoLabel: doc.photoLabel ?? 'Campaign photo',
    tint: doc.tint ?? '#EEE8FB',
    tintText: doc.tintText ?? '#2E1065',
    draft: Boolean(doc.draft),
    submittedAt: doc.submittedAt ? new Date(doc.submittedAt).toISOString() : null,
    ...(doc.photo ? { photo: doc.photo } : {}),
    ...(doc.photoAlt ? { photoAlt: doc.photoAlt } : {}),
    ...(doc.featured ? { featured: true } : {}),
    ...(doc.creator ? { creator: doc.creator } : {}),
    ...(doc.quote ? { quote: doc.quote } : {}),
    ...(doc.spend?.length
      ? { spend: doc.spend.map((s: any) => ({ label: s.label, amount: s.amount })) }
      : {}),
    ...(doc.documents?.length
      ? { documents: doc.documents.map((d: any) => ({ name: d.name, status: d.status })) }
      : {}),
  };
}

/** Everything this creator filed, drafts included, newest first. */
export async function listCreatorCampaigns(userId: string): Promise<CreatorCampaign[]> {
  await connectToDatabase();
  const docs = await CampaignModel.find({ owner: userId })
    .sort({ draft: -1, updatedAt: -1 })
    .lean<Lean[]>();
  return docs.map(toCreatorCampaign);
}

export async function getCreatorCampaign(
  userId: string,
  slug: string,
): Promise<CreatorCampaign | null> {
  await connectToDatabase();
  const doc = await CampaignModel.findOne({ slug, owner: userId }).lean<Lean | null>();
  return doc ? toCreatorCampaign(doc) : null;
}

export type CreatorMetric = {
  label: string;
  value: string;
  sub: string;
  tone: 'ink' | 'royal' | 'gold' | 'success';
  spark?: number[];
};

export type CreatorOverview = {
  campaigns: CreatorCampaign[];
  metrics: CreatorMetric[];
  totalPledged: string;
  /** The campaign the overview speaks about: the active one, else the newest. */
  focus: CreatorCampaign | null;
};

/**
 * The four figures on the creator masthead.
 *
 * The four capital states are kept apart and never summed: requested is not
 * approved, approved is not deployed, and an outstanding obligation is
 * principal before earnings.
 */
export async function getCreatorOverview(userId: string): Promise<CreatorOverview> {
  const campaigns = await listCreatorCampaigns(userId);
  const live = campaigns.filter((c) => !c.draft);

  const requested = live.reduce((n, c) => n + (c.capitalRequested ?? 0), 0);
  const approved = live.reduce((n, c) => n + c.committed, 0);
  const deployed = live.reduce((n, c) => n + c.deployed, 0);
  const pledged = campaigns.reduce((n, c) => n + c.pledged, 0);
  const withRequest = live.filter((c) => c.capitalRequested).length;

  const focus =
    live.find((c) => c.status === 'Syndication open') ?? live[0] ?? campaigns[0] ?? null;

  return {
    campaigns,
    totalPledged: money(pledged),
    focus,
    metrics: [
      {
        label: 'Financing requested',
        value: money(requested),
        sub: `Across ${withRequest} application${withRequest === 1 ? '' : 's'}`,
        tone: 'ink',
      },
      {
        label: 'Approved funding',
        value: money(approved),
        sub: requested ? `${ratio(approved, requested)}% of request` : 'No request filed',
        tone: 'royal',
      },
      {
        label: 'Deployed to date',
        value: money(deployed),
        sub: approved ? `${ratio(deployed, approved)}% of approved funding` : 'Nothing released',
        tone: 'gold',
      },
      {
        label: 'Outstanding obligation',
        value: money(deployed),
        sub: 'Principal, before earnings',
        tone: 'success',
      },
    ],
  };
}

export type PlanChannel = { name: string; budget: number; share: number; color: string };
export type PlanMilestone = {
  when: string;
  target: string;
  metric: string;
  state: 'done' | 'current' | 'upcoming';
};

export type Plan = {
  id: string;
  campaignSlug: string;
  campaignName: string;
  version: number;
  status: string;
  objective: string;
  audience: string;
  geography: string;
  promotion: string;
  channels: PlanChannel[];
  milestones: PlanMilestone[];
  total: string;
};

function toPlan(doc: MarketingPlanDoc & { _id: unknown }, slug: string, name: string): Plan {
  const channels = (doc.channels ?? []).map((c) => ({
    name: c.name,
    budget: c.budget,
    share: c.share ?? 0,
    color: c.color ?? '#2E1065',
  }));
  return {
    id: String(doc._id),
    campaignSlug: slug,
    campaignName: name,
    version: doc.version,
    status: doc.status ?? 'Draft',
    objective: doc.objective ?? '',
    audience: doc.audience ?? '',
    geography: doc.geography ?? '',
    promotion: doc.promotion ?? '',
    channels,
    milestones: (doc.milestones ?? []).map((m) => ({
      when: m.when,
      target: m.target,
      metric: m.metric ?? '',
      state: (m.state ?? 'upcoming') as PlanMilestone['state'],
    })),
    total: moneyCompact(channels.reduce((n, c) => n + c.budget, 0)),
  };
}

/** The current plan for a creator's campaign — the highest version. */
export async function getCurrentPlan(userId: string, slug?: string): Promise<Plan | null> {
  await connectToDatabase();

  const campaign = slug
    ? await CampaignModel.findOne({ slug, owner: userId }).lean<Lean | null>()
    : await CampaignModel.findOne({ owner: userId, draft: { $ne: true } })
        .sort({ updatedAt: -1 })
        .lean<Lean | null>();
  if (!campaign) return null;

  const plan = await MarketingPlan.findOne({ campaign: campaign._id })
    .sort({ version: -1 })
    .lean<(MarketingPlanDoc & { _id: unknown }) | null>();
  if (!plan) return null;

  return toPlan(plan, campaign.slug, campaign.name);
}

/* ------------------------------------------------------------------ *
 * The creator overview's own sections
 *
 * Everything below `/creator`'s metric rail was drawn from the
 * illustrative records in src/data: a six-step application timeline, a
 * three-tranche deployment schedule, an action list, a document list and a
 * message list. A creator who had filed nothing read all of it as their
 * own. These build the same shapes from the creator's actual records, and
 * an account with nothing gets empty lists rather than someone else's.
 * ------------------------------------------------------------------ */

export type DashStep = { label: string; when: string; state: 'done' | 'current' | 'upcoming' };
export type DashAction = { title: string; due: string; state: 'overdue' | 'open' | 'done' };
export type DashTranche = {
  no: string;
  name: string;
  note: string;
  status: string;
  amount: number;
};

export type DashActivity = {
  date: string;
  event: string;
  detail: string;
  ref: string;
  amount: string;
  tone: 'success' | 'royal' | 'danger' | 'muted' | 'gold';
};

export type DashDocument = { name: string; version: string; status: string };
export type DashMessage = { from: string; when: string; text: string; unread: boolean };

export type CreatorDashboard = {
  steps: DashStep[];
  activity: DashActivity[];
  documents: DashDocument[];
  messages: DashMessage[];
  actions: DashAction[];
  tranches: DashTranche[];
  /** The held tranche the overview's notice speaks about, if there is one. */
  heldNote: string | null;
  /** Deployed / committed-but-held / still sought, as percentages that total 100. */
  syndicate: { deployed: number; held: number; sought: number } | null;
  documentsOnFile: number;
  documentsMissing: number;
  unreadMessages: number;
};

const STEP_ORDER = [
  'Campaign submitted',
  'Documents uploaded',
  'Administrative review',
  'Syndication open',
  'Fully committed',
  'Settlement',
];

export async function getCreatorDashboard(
  userId: string,
  focus: CreatorCampaign | null,
): Promise<CreatorDashboard> {
  await connectToDatabase();

  const [{ getFundingSummary }, { listCreatorDocuments }, { listThreads }] = await Promise.all([
    import('./funding'),
    import('./documents'),
    import('./inbox'),
  ]);

  const funding = await getFundingSummary(userId);
  const docs = await listCreatorDocuments(userId);
  const threads = await listThreads(userId);

  const app = funding.current;

  /*
   * Which of the six stages a campaign has actually reached. 'current' marks
   * the furthest one it has got to, so nothing claims a stage it has not run.
   */
  const reached = (() => {
    if (!focus) return -1;
    if (focus.status === 'Repaying' || focus.status === 'Settled') return 5;
    if (focus.committed >= (focus.capitalRequested ?? Infinity)) return 4;
    if (focus.status === 'Syndication open' || focus.status === 'Funded') return 3;
    if (app && ['Submitted', 'In review', 'Approved'].includes(app.status)) return 2;
    if (docs.length) return 1;
    return 0;
  })();

  const steps: DashStep[] = focus
    ? STEP_ORDER.map((label, i) => ({
        label,
        when:
          i === 0 && focus.submittedAt
            ? focus.submittedAt
            : i === 2 && app?.decidedAt
              ? app.decidedAt
              : i <= reached
                ? 'Done'
                : 'Pending',
        state: i < reached ? 'done' : i === reached ? 'current' : 'upcoming',
      }))
    : [];

  const allTranches = funding.applications.flatMap((a) => a.tranches);
  const tranches: DashTranche[] = allTranches.map((t) => ({
    no: String(t.no).padStart(2, '0'),
    name: t.label,
    note: t.releasedAt ? `${t.condition} · released ${t.releasedAt}` : t.condition,
    status: t.state,
    amount: t.amount,
  }));

  const firstHeld = allTranches.find((t) => t.state === 'Held');
  const heldNote = firstHeld
    ? firstHeld.holdReason ||
      'An administrator is holding this tranche until a condition is met.'
    : null;

  /*
   * The three segments were fixed at 36/25/39. They are shares of the capital
   * requested, so an untouched campaign reads as wholly still sought.
   */
  const syndicate = (() => {
    if (!focus) return null;
    const total = focus.capitalRequested || focus.committed || 0;
    if (!total) return null;
    const deployed = Math.round((focus.deployed / total) * 100);
    const held = Math.max(0, Math.round((focus.committed / total) * 100) - deployed);
    return { deployed, held, sought: Math.max(0, 100 - deployed - held) };
  })();

  const actions: DashAction[] = [];
  if (firstHeld) {
    actions.push({
      title: heldNote ?? 'A tranche is held pending a condition',
      due: firstHeld.holdReason ? 'Requested by an administrator' : 'Awaiting a condition',
      state: 'overdue',
    });
  }
  for (const d of docs.filter((x) => x.status === 'Rejected')) {
    actions.push({ title: `Replace ${d.name}`, due: 'Returned by review', state: 'overdue' });
  }
  for (const d of docs.filter((x) => x.status === 'In review')) {
    actions.push({ title: `${d.name} is in review`, due: 'With an administrator', state: 'open' });
  }
  if (!focus) {
    actions.push({ title: 'File your first campaign', due: 'Nothing submitted yet', state: 'open' });
  } else if (!app) {
    actions.push({
      title: 'Apply for marketing capital',
      due: 'No application filed',
      state: 'open',
    });
  }

  return {
    steps,
    activity: funding.activity.map((a) => ({
      date: a.date,
      event: a.event,
      detail: a.detail,
      ref: a.ref,
      amount: a.amount,
      tone: a.tone,
    })),
    actions,
    tranches,
    documents: docs.map((d) => ({
      name: d.name,
      version: d.version,
      // The screen's badge reads "Released to investors" for a released file.
      status: d.status === 'Released' ? 'Released to investors' : d.status,
    })),
    messages: threads.slice(0, 3).map((t) => ({
      from: t.who,
      when: t.when,
      text: t.preview,
      unread: t.unread > 0,
    })),
    heldNote,
    syndicate,
    documentsOnFile: docs.length,
    documentsMissing: docs.filter((d) => d.status === 'Rejected').length,
    unreadMessages: threads.reduce((n, t) => n + t.unread, 0),
  };
}
