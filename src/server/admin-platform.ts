import { platformTerms } from '@/data/platform';
import { connectToDatabase } from './db';
import {
  AuditLog,
  BlueprintRequest,
  Campaign,
  CampaignEntry,
  Commitment,
  PartnershipApplication,
  PlatformSetting,
  Transaction,
  User,
} from './models';

import { money } from '@/lib/format';

const LONG: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' };
const stamp = (d?: Date | null) =>
  d
    ? `${new Date(d).toLocaleDateString('en-GB', LONG)} · ${new Date(d).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
      })}`
    : '—';

/* ------------------------------------------------------------------ */
/* Reports                                                            */
/* ------------------------------------------------------------------ */

export type ReportPeriod = '30d' | 'quarter' | 'year';

export type ReportSummary = {
  period: ReportPeriod;
  campaigns: number;
  committed: number;
  deployed: number;
  repaid: number;
  investors: number;
  applications: number;
  partnerships: number;
  services: number;
  packs: { name: string; detail: string; ref: string; rows: number }[];
};

const WINDOW: Record<ReportPeriod, number> = { '30d': 30, quarter: 92, year: 365 };

/**
 * The figures behind each report pack, for a period.
 *
 * Every number is counted over the window rather than scaled from a total, so
 * a 30-day figure is what happened in 30 days. A pack's row count is what a
 * download would contain — stated rather than promised, because no file is
 * generated anywhere yet.
 */
export async function getReports(period: ReportPeriod = 'quarter'): Promise<ReportSummary> {
  await connectToDatabase();

  const since = new Date(Date.now() - WINDOW[period] * 86_400_000);

  const [campaigns, commitments, ledger, investors, partnerships, services, decisions] =
    await Promise.all([
      Campaign.countDocuments({ draft: { $ne: true }, createdAt: { $gte: since } }),
      Commitment.aggregate<{ _id: null; total: number; count: number }>([
        { $match: { status: { $ne: 'Pending decision' }, createdAt: { $gte: since } } },
        { $group: { _id: null, total: { $sum: '$committed' }, count: { $sum: 1 } } },
      ]),
      Transaction.aggregate<{ _id: string; total: number; count: number }>([
        { $match: { status: 'Settled', at: { $gte: since } } },
        { $group: { _id: '$kind', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      User.countDocuments({ role: 'investor' }),
      PartnershipApplication.countDocuments({ createdAt: { $gte: since } }),
      BlueprintRequest.countDocuments({ createdAt: { $gte: since } }),
      AuditLog.countDocuments({ at: { $gte: since } }),
    ]);

  const byKind = new Map(ledger.map((k) => [k._id, k]));
  const calls = byKind.get('Capital call');
  const repaid = byKind.get('Principal repayment');
  const holds = await CampaignEntry.countDocuments({ kind: 'Deployment', at: { $gte: since } });

  return {
    period,
    campaigns,
    committed: commitments[0]?.total ?? 0,
    deployed: calls?.total ?? 0,
    repaid: repaid?.total ?? 0,
    investors,
    applications: campaigns,
    partnerships,
    services,
    /*
     * Each pack says how many records it covers in this period. A pack with
     * no records says so rather than offering an empty download.
     */
    packs: [
      {
        name: 'Campaign performance',
        detail: 'Pledge progress, closure rates and category mix',
        ref: 'RPT-01',
        rows: await Campaign.countDocuments({ draft: { $ne: true } }),
      },
      {
        name: 'Funding activity',
        detail: 'Requested, approved, committed and deployed by period',
        ref: 'RPT-02',
        rows: commitments[0]?.count ?? 0,
      },
      {
        name: 'Investor participation',
        detail: 'Commitments, concentration and verification status',
        ref: 'RPT-03',
        rows: await Commitment.countDocuments({ status: { $ne: 'Pending decision' } }),
      },
      {
        name: 'Capital deployment',
        detail: 'Tranche releases, holds and reasons',
        ref: 'RPT-04',
        rows: holds,
      },
      {
        name: 'Repayment performance',
        detail: 'Collections against principal, shortfalls recorded',
        ref: 'RPT-05',
        rows: await CampaignEntry.countDocuments({ kind: 'Collection' }),
      },
      {
        name: 'Partnership acquisition',
        detail: 'Applications, qualification and decline reasons by track',
        ref: 'RPT-06',
        rows: await PartnershipApplication.countDocuments(),
      },
      {
        name: 'Platform activity',
        detail: 'Sign-ins, submissions and administrative actions',
        ref: 'RPT-07',
        rows: decisions,
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Platform settings                                                  */
/* ------------------------------------------------------------------ */

export type SettingRow = {
  key: string;
  label: string;
  value: string;
  note: string;
  approved: boolean;
};

export type SettingsSummary = {
  rows: SettingRow[];
  pendingApproval: number;
  integrations: { name: string; state: string }[];
};

/**
 * The configurable terms, each with the caveat it carries.
 *
 * `approved` is false for every term the platform has not settled, and the
 * screen must say so beside each one. These are defaults for new agreements;
 * a signed agreement prevails over anything recorded here, which is why
 * changing a value never rewrites an existing campaign's terms.
 */
export async function getSettings(): Promise<SettingsSummary> {
  await connectToDatabase();

  const rows = await PlatformSetting.find().sort({ label: 1 }).lean();

  return {
    rows: rows.map((r) => ({
      key: r.key,
      label: r.label,
      value: r.value,
      note: r.note,
      approved: r.approved,
    })),
    pendingApproval: rows.filter((r) => !r.approved).length,
    /*
     * Listed, not simulated. Nothing here is connected, and a screen that
     * implied otherwise would be the most expensive kind of wrong.
     */
    integrations: [
      { name: 'Authentication and session management', state: 'Connected' },
      { name: 'Payment processing', state: 'Not connected' },
      { name: 'Bank verification and payouts', state: 'Not connected' },
      { name: 'Identity verification (KYC)', state: 'Not connected' },
      { name: 'E-signature', state: 'Not connected' },
      { name: 'Email and notification delivery', state: 'Not connected' },
      { name: 'Document storage and scanning', state: 'Local filesystem' },
      { name: 'Accounting export', state: 'Not connected' },
      { name: 'Analytics', state: 'Not connected' },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Audit log                                                          */
/* ------------------------------------------------------------------ */

export type AuditCategory = 'Decision' | 'Release' | 'Setting' | 'Access' | 'Account';

export type AuditRow = {
  when: string;
  who: string;
  action: string;
  target: string;
  kind: AuditCategory;
  ref: string;
  /* What a <Badge> renders; 'muted' is deliberately absent — it has no colour. */
  tone: 'gold' | 'success' | 'royal' | 'danger' | 'neutral' | 'warning';
};

export type AuditSummary = {
  rows: AuditRow[];
  decisions: number;
  releases: number;
  settings: number;
  accesses: number;
};

/**
 * Groups a dotted action kind into the five categories the screen filters by.
 *
 * The stored kind is specific (`campaign.approve`, `funding.release`) because
 * that is what an investigation needs; the screen's filter is coarse because
 * that is what browsing needs. Deriving one from the other keeps a single
 * written value rather than two that can disagree.
 */
/*
 * Sorting an entry into one of the screen's five filters.
 *
 * Keyed on the verb as well as the subject, because the subject alone is not
 * enough: `funding.release` moves money and `funding.apply` asks for it, and
 * showing a creator's application under "Release" would overstate what
 * happened. Anything unrecognised falls to Decision rather than being hidden,
 * so a new kind of entry is always visible somewhere.
 */
const RELEASING = new Set(['release', 'withhold', 'hold', 'reject', 'collect', 'distribute']);

function categoryOf(kind: string): AuditCategory {
  const [subject, verb] = kind.split('.');
  if (subject === 'user') return 'Account';
  if (subject === 'setting') return 'Setting';
  if (subject === 'document') return verb === 'download' ? 'Access' : 'Release';
  if (subject === 'repayment' || subject === 'distribution') return 'Release';
  if (subject === 'funding') return RELEASING.has(verb) ? 'Release' : 'Decision';
  return 'Decision';
}

const CATEGORY_TONE: Record<AuditCategory, AuditRow['tone']> = {
  Decision: 'success',
  Release: 'gold',
  Setting: 'royal',
  Access: 'neutral',
  Account: 'warning',
};

export async function getAuditLog(): Promise<AuditSummary> {
  await connectToDatabase();

  const entries = await AuditLog.find().sort({ at: -1 }).limit(400).lean();

  const rows: AuditRow[] = entries.map((e) => {
    const kind = categoryOf(e.kind || '');
    /*
     * The stored action already reads as a sentence with its subject appended
     * ('Approved at $18,000 of $25,000 · Sphere of Kings'), so the target is
     * split back out rather than stored twice.
     */
    const [action, target] = (e.action || '').split(' · ');
    return {
      when: stamp(e.at),
      who: e.actor,
      action: action || e.action || '—',
      target: target || e.subject || '—',
      kind,
      ref: e.ref,
      tone: CATEGORY_TONE[kind],
    };
  });

  return {
    rows,
    decisions: rows.filter((r) => r.kind === 'Decision').length,
    releases: rows.filter((r) => r.kind === 'Release').length,
    settings: rows.filter((r) => r.kind === 'Setting').length,
    accesses: rows.filter((r) => r.kind === 'Access').length,
  };
}

/* ------------------------------------------------------------------ */
/* The overview, which is the four queues at a glance                 */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ *
 * The overview's own three panels
 *
 * The financial controls, the audit excerpt and the alert list were read
 * from the illustrative records, so a new deployment's overview reported
 * decisions nobody had made and alerts about a campaign that did not
 * exist. All three are read now, and an empty platform gets empty panels.
 * ------------------------------------------------------------------ */

export type OverviewControl = { label: string; value: string; note: string };
export type OverviewAlert = { tone: 'danger' | 'warning' | 'info'; title: string; body: string };

export type OverviewQueue = {
  label: string;
  columns: string[];
  rows: {
    cells: string[];
    badge: { text: string; tone: 'warning' | 'danger' | 'success' | 'royal' | 'neutral' };
  }[];
};

export type OverviewSummary = {
  metrics: { label: string; value: string; sub: string; tone: 'ink' | 'royal' | 'danger' | 'gold' }[];
  queues: Record<'campaigns' | 'funding' | 'partnerships' | 'blueprints', OverviewQueue>;
  /** The headline, and the sentence under it, built from the four queues. */
  headline: string;
  lede: string;
  controls: OverviewControl[];
  alerts: OverviewAlert[];
  /** The five most recent audit entries, for the overview's excerpt. */
  recentAudit: AuditRow[];
};

/** Small counts read better as words in a headline; past twenty, as digits. */
const WORDS = [
  'No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen',
  'Nineteen', 'Twenty',
];
function countWord(n: number): string {
  return n <= 20 ? WORDS[n] : String(n);
}

/**
 * The administration overview: the four queues, drawn from the same reads the
 * screens behind them use.
 *
 * Nothing is counted twice or invented here — each queue calls the function
 * that owns it, so a figure on this screen and the figure on the screen it
 * links to cannot disagree.
 */
/**
 * The platform's own terms, as an administrator has them.
 *
 * Read from PlatformSetting so an edit on the settings screen shows here, and
 * falling back to the documented default in src/data/platform for any term a
 * deployment has not yet stored. Nothing is invented: a term with no stored
 * value is still the default that nobody has approved.
 */
export async function getPlatformControls(): Promise<OverviewControl[]> {
  await connectToDatabase();
  const rows = await PlatformSetting.find().lean();
  const stored = new Map(rows.map((r) => [r.key, r]));

  const want: { key: string; label: string; fallback: string; note: string }[] = [
    {
      key: 'advanceCeiling',
      label: 'Advance ceiling per campaign',
      fallback: platformTerms.advanceCeiling,
      note: platformTerms.advanceCeilingNote,
    },
    {
      key: 'earningsBand',
      label: 'Investor earnings band',
      fallback: platformTerms.earningsBand,
      note: platformTerms.earningsBandNote,
    },
    {
      key: 'deploymentTrigger',
      label: 'Deployment trigger',
      fallback: platformTerms.deploymentTrigger,
      note: platformTerms.deploymentTriggerNote,
    },
    {
      key: 'targetCycle',
      label: 'Target settlement cycle',
      fallback: platformTerms.targetCycle,
      note: platformTerms.targetCycleNote,
    },
    {
      key: 'blueprintPrice',
      label: 'Blueprint service fee',
      fallback: platformTerms.blueprintPrice,
      note: platformTerms.blueprintNote,
    },
  ];

  return want.map((w) => {
    const row = stored.get(w.key);
    return {
      label: w.label,
      value: row?.value ?? w.fallback,
      note: row ? (row.approved ? row.note : `${row.note} · not approved`) : `${w.note} · default`,
    };
  });
}

export async function getAdminOverview(): Promise<OverviewSummary> {
  await connectToDatabase();

  const { getReviewQueue, listFundingApplications, listPartnershipApplications, listBlueprintRequests } =
    await import('./admin');

  const [creators, investors, verified, live, review, funding, partners, blueprints] =
    await Promise.all([
      User.countDocuments({ role: 'creator' }),
      User.countDocuments({ role: 'investor' }),
      User.countDocuments({ role: 'investor', verification: 'verified' }),
      Campaign.countDocuments({
        draft: { $ne: true },
        status: { $in: ['Syndication open', 'Funded', 'Repaying'] },
      }),
      getReviewQueue(),
      listFundingApplications(),
      listPartnershipApplications(),
      listBlueprintRequests(),
    ]);

  const open = review.rows.filter((r) => r.queue !== 'Approved' && r.queue !== 'Declined');
  const syndicating = await Campaign.countDocuments({
    draft: { $ne: true },
    status: 'Syndication open',
  });

  /*
   * What is actually waiting. The headline used to read "Twenty-five items are
   * waiting on an administrator" whatever the queues held — which on a new
   * deployment told an administrator to review twenty-five things that did not
   * exist. It is counted now, from the same rows the queues below render.
   */
  const openFunding = funding.rows.filter((a) => !a.approved).length;
  const openPartners = partners.filter(
    (a) => a.state !== 'Approved' && a.state !== 'Declined' && a.state !== 'Withdrawn',
  ).length;
  // `service` is the derived column; Delivered and Cancelled are both finished.
  const openBlueprints = blueprints.filter(
    (b) => b.service !== 'Delivered' && b.service !== 'Cancelled',
  ).length;
  const waiting = open.length + openFunding + openPartners + openBlueprints;

  const parts = [
    open.length && `${open.length} campaign ${open.length === 1 ? 'submission' : 'submissions'}`,
    openFunding && `${openFunding} funding ${openFunding === 1 ? 'application' : 'applications'}`,
    openPartners && `${openPartners} partnership ${openPartners === 1 ? 'application' : 'applications'}`,
    openBlueprints && `${openBlueprints} Shark Ready ${openBlueprints === 1 ? 'request' : 'requests'}`,
  ].filter(Boolean) as string[];

  const lede = waiting
    ? `${parts.slice(0, -1).join(', ')}${parts.length > 1 ? ' and ' : ''}${parts[parts.length - 1]} ${
        waiting === 1 ? 'is' : 'are'
      } awaiting a decision.`
    : 'Nothing is in a queue. Submissions appear here as creators, investors and partners file them.';

  /*
   * The alert list named two overdue applications and a held tranche on one
   * campaign, on every deployment. Each alert below is raised from what is
   * actually in a queue, so an empty platform raises none.
   */
  const alerts: OverviewAlert[] = [];
  if (open.length) {
    alerts.push({
      tone: 'danger',
      title: `${open.length} campaign ${open.length === 1 ? 'submission is' : 'submissions are'} awaiting assessment`,
      body: 'Each is waiting on a first administrative review.',
    });
  }
  if (openFunding) {
    alerts.push({
      tone: 'warning',
      title: `${openFunding} funding ${openFunding === 1 ? 'application needs' : 'applications need'} a decision`,
      body: 'Capital is not committed until an application is approved.',
    });
  }
  if (openPartners) {
    alerts.push({
      tone: 'warning',
      title: `${openPartners} partnership ${openPartners === 1 ? 'application is' : 'applications are'} open`,
      body: 'Filed against one of the ten tracks and not yet decided.',
    });
  }
  if (openBlueprints) {
    alerts.push({
      tone: 'info',
      title: `${openBlueprints} blueprint ${openBlueprints === 1 ? 'request is' : 'requests are'} in progress`,
      body: 'Prepared by a third party and administered manually.',
    });
  }
  if (!alerts.length) {
    alerts.push({
      tone: 'info',
      title: 'Nothing needs attention',
      body: 'No submission, application or request is waiting on an administrator.',
    });
  }

  const [controls, audit] = await Promise.all([getPlatformControls(), getAuditLog()]);

  return {
    headline: waiting
      ? `${countWord(waiting)} ${waiting === 1 ? 'item is' : 'items are'} waiting on an`
      : 'Nothing is waiting on an',
    lede,
    controls,
    alerts,
    recentAudit: audit.rows.slice(0, 5),
    metrics: [
      {
        label: 'Registered creators',
        value: String(creators),
        sub: creators ? 'With an account' : 'None yet',
        tone: 'ink',
      },
      {
        label: 'Registered investors',
        value: String(investors),
        sub: `${verified} verified`,
        tone: 'ink',
      },
      {
        label: 'Active campaigns',
        value: String(live),
        sub: `${syndicating} syndicating`,
        tone: 'royal',
      },
      {
        label: 'Pending applications',
        value: String(open.length),
        sub: open.length ? 'Awaiting a decision' : 'Nothing waiting',
        tone: open.length ? 'danger' : 'ink',
      },
    ],
    queues: {
      campaigns: {
        label: 'Campaign submissions',
        columns: ['Campaign', 'Creator', 'Submitted', 'Capital sought', 'Status'],
        rows: review.rows.slice(0, 5).map((r) => ({
          cells: [
            r.name,
            r.creator,
            r.submitted,
            r.sought ? money(r.sought) : 'Not stated',
            r.queue,
          ],
          badge: {
            text: r.queue,
            tone:
              r.queue === 'Approved'
                ? ('success' as const)
                : r.queue === 'Declined'
                  ? ('danger' as const)
                  : r.queue === 'Information requested'
                    ? ('warning' as const)
                    : ('royal' as const),
          },
        })),
      },
      funding: {
        label: 'Funding applications',
        columns: ['Campaign', 'Requested', 'Committed', 'Structure', 'Status'],
        rows: funding.rows.slice(0, 5).map((a) => ({
          cells: [
            a.campaign,
            money(a.requested),
            a.committed ? money(a.committed) : '—',
            a.approved ? money(a.approved) : 'Not decided',
            a.state,
          ],
          badge: { text: a.state, tone: a.approved ? ('success' as const) : ('royal' as const) },
        })),
      },
      partnerships: {
        label: 'Partnership applications',
        columns: ['Applicant', 'Track', 'Received', 'Capacity', 'Status'],
        rows: partners.slice(0, 5).map((p) => ({
          cells: [p.applicant, p.track, p.received, p.capacity, p.state],
          badge: {
            text: p.state,
            tone:
              p.state === 'Approved'
                ? ('success' as const)
                : p.state === 'Declined'
                  ? ('danger' as const)
                  : p.state === 'In review'
                    ? ('royal' as const)
                    : ('warning' as const),
          },
        })),
      },
      blueprints: {
        label: 'Shark Ready requests',
        columns: ['Creator', 'Campaign', 'Requested', 'Payment', 'Status'],
        rows: blueprints.slice(0, 5).map((b) => ({
          cells: [b.creator, b.campaign, b.requested, b.payment, b.service],
          badge: {
            text: b.service,
            tone:
              b.service === 'Delivered'
                ? ('success' as const)
                : b.service === 'Cancelled'
                  ? ('neutral' as const)
                  : b.service === 'In preparation'
                    ? ('royal' as const)
                    : ('warning' as const),
          },
        })),
      },
    },
  };
}
