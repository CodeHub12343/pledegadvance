import { money, moneyCompact, ratio, signedMoney } from '@/lib/format';
import { connectToDatabase } from './db';
import { Campaign, CampaignEntry, Commitment, FundingApplication } from './models';

export type ThreadEntry = { who: string; when: string; admin: boolean; text: string };

export type Tranche = {
  no: number;
  label: string;
  amount: number;
  state: string;
  condition: string;
  holdReason: string;
  releasedAt: string | null;
};

export type ApplicationSummary = {
  ref: string;
  campaignSlug: string;
  campaignName: string;
  status: string;
  requested: number;
  approved: number | null;
  structure: string;
  useOfFunds: string;
  submittedAt: string | null;
  decidedAt: string | null;
  decisionNote: string;
  tranches: Tranche[];
  thread: ThreadEntry[];
  events: {
    when: string;
    /** ISO, so rows from several applications can be merged in date order. */
    at: string;
    event: string;
    detail: string;
    amount: number;
    ref: string;
    kind: string;
  }[];
};

/** '07 Dec · 14:20', as the thread renders it. */
function stamp(value: Date | string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-GB', { month: 'short' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day} ${month} · ${time}`;
}

export async function listApplications(creatorId: string): Promise<ApplicationSummary[]> {
  await connectToDatabase();

  const apps = await FundingApplication.find({ creator: creatorId })
    .sort({ createdAt: -1 })
    .lean();
  if (!apps.length) return [];

  const campaigns = await Campaign.find({ _id: { $in: apps.map((a) => a.campaign) } })
    .select('slug name')
    .lean();
  const byId = new Map(campaigns.map((c) => [String(c._id), c]));

  return apps.map((a) => {
    const campaign = byId.get(String(a.campaign));
    return {
      ref: a.ref,
      campaignSlug: campaign?.slug ?? '',
      campaignName: campaign?.name ?? 'Campaign',
      status: a.status,
      requested: a.amountRequested,
      approved: a.amountApproved ?? null,
      structure: a.structure ?? '',
      useOfFunds: a.useOfFunds ?? '',
      submittedAt: a.submittedAt ? new Date(a.submittedAt).toISOString() : null,
      decidedAt: a.decidedAt ? new Date(a.decidedAt).toISOString() : null,
      decisionNote: a.decisionNote ?? '',
      tranches: (a.tranches ?? []).map((t) => ({
        no: t.no,
        label: t.label ?? '',
        amount: t.amount,
        state: t.state ?? 'Scheduled',
        condition: t.condition ?? '',
        holdReason: t.holdReason ?? '',
        releasedAt: t.releasedAt ? new Date(t.releasedAt).toISOString() : null,
      })),
      thread: (a.thread ?? [])
        .slice()
        .sort((x, y) => new Date(y.at ?? 0).getTime() - new Date(x.at ?? 0).getTime())
        .map((e) => ({ who: e.who, when: stamp(e.at), admin: Boolean(e.admin), text: e.text })),
      events: (a.events ?? [])
        .slice()
        .sort((x, y) => new Date(y.at ?? 0).getTime() - new Date(x.at ?? 0).getTime())
        .map((e) => ({
          when: stamp(e.at),
          at: new Date(e.at ?? 0).toISOString(),
          event: e.event,
          detail: e.detail ?? '',
          amount: e.amount ?? 0,
          ref: e.ref ?? '',
          kind: e.kind ?? 'release',
        })),
    };
  });
}

/** A row of the funding-activity table. */
export type ActivityRow = {
  date: string;
  event: string;
  detail: string;
  amount: string;
  tone: 'success' | 'gold' | 'muted' | 'danger';
  ref: string;
  kind: string;
};

const TONE: Record<string, ActivityRow['tone']> = {
  release: 'success',
  commitment: 'gold',
  repayment: 'danger',
  hold: 'muted',
};

export type FundingSummary = {
  applications: ApplicationSummary[];
  /** The application the screens speak about: the open one, else the newest. */
  current: ApplicationSummary | null;
  approved: string;
  released: string;
  outstanding: string;
  releasedShare: number;
  activity: ActivityRow[];
  /*
   * The four figures the screen's metric rail shows. They were literals —
   * $52,000 committed, $31,000 released, $21,000 held — so a creator with no
   * funding at all read another campaign's numbers as their own.
   */
  committed: string;
  held: string;
  repaid: string;
  /** How many investors hold a position across this creator's campaigns. */
  participants: number;
  /*
   * Who funded the campaign, pseudonymised the way the rest of the
   * application names investors. The screen drew four illustrative
   * participants, so a creator with no syndicate read someone else's.
   */
  syndicate: {
    label: string;
    when: string;
    amount: number;
    share: number;
    color: string;
  }[];
  /*
   * The settlement waterfall, from the campaign ledger. Each step was a fixed
   * string — $214,800 collected, $181,320 retained — on every campaign.
   */
  settlement: { step: number; label: string; amount: string; tone: 'onDark' | 'success' | 'gold' }[];
};

export async function getFundingSummary(creatorId: string): Promise<FundingSummary> {
  const applications = await listApplications(creatorId);
  const current =
    applications.find((a) => ['Submitted', 'In review', 'Approved'].includes(a.status)) ??
    applications[0] ??
    null;

  const approved = applications.reduce((n, a) => n + (a.approved ?? 0), 0);
  const released = applications.reduce(
    (n, a) => n + a.tranches.filter((t) => t.state === 'Released').reduce((m, t) => m + t.amount, 0),
    0,
  );
  const repaid = applications.reduce(
    (n, a) => n + a.tranches.filter((t) => t.state === 'Repaid').reduce((m, t) => m + t.amount, 0),
    0,
  );

  const held = applications.reduce(
    (n, a) => n + a.tranches.filter((t) => t.state === 'Held').reduce((m, t) => m + t.amount, 0),
    0,
  );

  /*
   * Committed is the investors' side and lives in Commitment, not in the
   * application — approving $52,000 does not mean anybody has committed it.
   */
  const slugs = [...new Set(applications.map((a) => a.campaignSlug))];
  const campaignIds = slugs.length
    ? (await Campaign.find({ slug: { $in: slugs } }).select('_id').lean()).map((c) => c._id)
    : [];
  const positions = campaignIds.length
    ? await Commitment.find({ campaign: { $in: campaignIds } })
        .select('committed investor createdAt')
        .sort({ createdAt: 1 })
        .lean()
    : [];
  const committed = positions.reduce((n, c) => n + (c.committed ?? 0), 0);
  const participants = new Set(positions.map((c) => String(c.investor))).size;

  /*
   * Investors are lettered in the order they committed, which is how the rest
   * of the application refers to them. The creator is told what was committed
   * and when, never who — identity is the administrator's to disclose.
   */
  const SHADES = ['#2E1065', '#5B21B6', '#7C3AED', '#C9961B', '#9F7AEA'];
  const syndicate = positions.map((c, i) => ({
    label: `Investor ${String.fromCharCode(65 + i)}`,
    when: c.createdAt
      ? `committed ${new Date(c.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}`
      : 'committed',
    amount: c.committed ?? 0,
    share: committed ? Math.round(((c.committed ?? 0) / committed) * 1000) / 10 : 0,
    color: SHADES[i % SHADES.length],
  }));

  const entries = campaignIds.length
    ? await CampaignEntry.find({ campaign: { $in: campaignIds } }).select('kind amount').lean()
    : [];
  const sumOf = (kind: string) =>
    entries.filter((e) => e.kind === kind).reduce((n, e) => n + (e.amount ?? 0), 0);
  const collected = sumOf('Collection');
  const fees = sumOf('Service fee');

  /*
   * Earnings reach investors through the per-position ledger, not this one, so
   * they are summed from there rather than inferred from a collection.
   */
  const { ledgerForCampaign } = await import('./ledger');
  let earningsPaid = 0;
  for (const id of campaignIds) {
    earningsPaid += (await ledgerForCampaign(id)).earnings;
  }

  /*
   * The activity table is built from the applications' own event logs rather
   * than a separate collection, so a row can never disagree with the tranche
   * it reports.
   */
  const activity: ActivityRow[] = applications
    .flatMap((a) =>
      a.events.map((e) => ({
        at: e.at,
        date: e.when.split(' · ')[0] ?? e.when,
        event: e.event,
        detail: e.detail,
        amount: e.amount ? signedMoney(e.kind === 'repayment' ? -e.amount : e.amount) : '—',
        tone: TONE[e.kind] ?? 'muted',
        ref: e.ref || a.ref,
        kind: e.kind,
      })),
    )
    .sort((x, y) => new Date(y.at).getTime() - new Date(x.at).getTime())
    .map(({ at: _at, ...row }) => row);

  return {
    applications,
    current,
    activity,
    approved: money(approved),
    released: money(released),
    // Principal only. Earnings settle separately, per the agreement.
    outstanding: money(Math.max(0, released - repaid)),
    releasedShare: ratio(released, approved),
    committed: money(committed),
    held: money(held),
    repaid: money(repaid),
    participants,
    syndicate,
    settlement: [
      { step: 1, label: 'Campaign proceeds collected', amount: money(collected), tone: 'onDark' },
      { step: 2, label: 'Principal returned to investors', amount: money(repaid), tone: 'success' },
      {
        step: 3,
        label: 'Investor earnings distributed',
        amount: money(earningsPaid),
        tone: 'gold',
      },
      {
        step: 4,
        label: 'Platform fees recorded',
        amount: fees ? money(fees) : 'Per agreement',
        tone: 'onDark',
      },
      {
        step: 5,
        label: 'Balance retained by creator',
        amount: money(Math.max(0, collected - repaid - earningsPaid - fees)),
        tone: 'onDark',
      },
    ],
  };
}

export { moneyCompact };
