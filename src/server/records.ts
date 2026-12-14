import { money } from '@/lib/format';
import { fileSize } from '@/lib/filesize';
import { connectToDatabase } from './db';
import {
  Campaign,
  Commitment,
  DocumentFile,
  FundingApplication,
  Notification,
  Transaction,
} from './models';
import { TRANSACTION_DIRECTION } from './models';
import { ledgerByCommitment, ledgerForInvestor, totalsOf } from './ledger';
import { ago } from './inbox';

const SHORT: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' };
const day = (d?: Date | null) => (d ? new Date(d).toLocaleDateString('en-GB', SHORT) : '—');

/* ------------------------------------------------------------------ */
/* Transactions                                                        */
/* ------------------------------------------------------------------ */

export type LedgerRow = {
  date: string;
  campaign: string;
  kind: 'Capital call' | 'Principal repayment' | 'Investor earnings' | 'Commitment';
  amount: string;
  ref: string;
  status: 'Settled' | 'Pending';
  tone: 'gold' | 'success' | 'royal' | 'danger';
};

const TONE: Record<string, LedgerRow['tone']> = {
  'Capital call': 'danger',
  'Principal repayment': 'success',
  'Investor earnings': 'gold',
  Commitment: 'royal',
};

/**
 * The sign is not stored; it comes from the kind. A capital call leaves the
 * investor, a repayment and a distribution arrive, and a commitment is an
 * obligation rather than a payment, so it carries no sign at all.
 */
function signed(kind: string, amount: number) {
  const direction = TRANSACTION_DIRECTION[kind as keyof typeof TRANSACTION_DIRECTION];
  if (direction === 'out') return `−${money(amount)}`;
  if (direction === 'in') return `+${money(amount)}`;
  return money(amount);
}

export type TransactionSummary = {
  rows: LedgerRow[];
  metrics: { label: string; value: string; sub: string; tone: 'gold' | 'success' | 'royal' | 'danger' }[];
};

export async function listTransactions(investorId: string): Promise<TransactionSummary> {
  await connectToDatabase();

  const entries = await Transaction.find({ investor: investorId }).sort({ at: -1 }).lean();
  const campaigns = await Campaign.find({ _id: { $in: entries.map((e) => e.campaign) } })
    .select('name')
    .lean();
  const named = new Map(campaigns.map((c) => [String(c._id), c.name]));

  const rows: LedgerRow[] = entries.map((e) => ({
    date: day(e.at),
    campaign: named.get(String(e.campaign)) ?? 'Campaign',
    kind: e.kind as LedgerRow['kind'],
    amount: signed(e.kind, e.amount),
    ref: e.ref,
    status: e.status as LedgerRow['status'],
    tone: TONE[e.kind] ?? 'royal',
  }));

  /*
   * Each figure counts its own kind of entry and says how many. A single
   * "total" across kinds would add capital leaving the investor to principal
   * coming back, which describes nothing.
   */
  const of = (kind: string, status = 'Settled') =>
    entries.filter((e) => e.kind === kind && e.status === status);
  const total = (kind: string, status = 'Settled') =>
    of(kind, status).reduce((n, e) => n + e.amount, 0);
  const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

  return {
    rows,
    metrics: [
      {
        label: 'Capital called',
        value: money(total('Capital call')),
        sub: plural(of('Capital call').length, 'call'),
        tone: 'gold',
      },
      {
        label: 'Principal returned',
        value: money(total('Principal repayment')),
        sub: plural(of('Principal repayment').length, 'repayment'),
        tone: 'success',
      },
      {
        label: 'Earnings received',
        value: money(total('Investor earnings')),
        sub: plural(of('Investor earnings').length, 'distribution'),
        tone: 'royal',
      },
      {
        label: 'Pending commitments',
        value: money(total('Commitment', 'Pending')),
        sub: 'Awaiting signature',
        tone: 'danger',
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Distributions                                                       */
/* ------------------------------------------------------------------ */

export type DistributionRow = {
  date: string;
  campaign: string;
  kind: string;
  amount: string;
  tone: 'success' | 'gold';
  ref: string;
};

export type DistributionSummary = {
  rows: DistributionRow[];
  repaid: number;
  earnings: number;
  outstanding: number;
  settled: number;
  metrics: { label: string; value: string; sub: string; tone: 'success' | 'gold' | 'royal' | 'ink' }[];
};

export async function getDistributions(investorId: string): Promise<DistributionSummary> {
  await connectToDatabase();

  const [entries, moved, positions] = await Promise.all([
    Transaction.find({
      investor: investorId,
      kind: { $in: ['Principal repayment', 'Investor earnings'] },
    })
      .sort({ at: -1 })
      .lean(),
    ledgerForInvestor(investorId),
    Commitment.find({ investor: investorId }).select('campaign status').lean(),
  ]);

  const campaigns = await Campaign.find({ _id: { $in: entries.map((e) => e.campaign) } })
    .select('name')
    .lean();
  const named = new Map(campaigns.map((c) => [String(c._id), c.name]));

  /*
   * Principal outstanding is deployed capital that has not come back. It is a
   * subtraction between two states, never a sum of them.
   */
  const outstanding = Math.max(0, moved.deployed - moved.repaid);
  const settled = positions.filter((p) => p.status === 'Settled').length;

  return {
    rows: entries.map((e) => ({
      date: day(e.at),
      campaign: named.get(String(e.campaign)) ?? 'Campaign',
      kind: e.kind,
      amount: `+${money(e.amount)}`,
      tone: e.kind === 'Investor earnings' ? 'gold' : 'success',
      ref: e.ref,
    })),
    repaid: moved.repaid,
    earnings: moved.earnings,
    outstanding,
    settled,
    metrics: [
      {
        label: 'Principal repaid',
        value: money(moved.repaid),
        sub: 'From collections',
        tone: 'success',
      },
      {
        label: 'Investor earnings',
        value: money(moved.earnings),
        sub: 'Distributed to date',
        tone: 'gold',
      },
      {
        label: 'Principal outstanding',
        value: money(outstanding),
        sub: 'Deployed, not yet returned',
        tone: 'royal',
      },
      {
        label: 'Settled positions',
        value: String(settled),
        sub: settled === 0 ? 'None reconciled yet' : 'Fully reconciled',
        tone: 'ink',
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Deployment                                                          */
/* ------------------------------------------------------------------ */

export type DeploymentCall = {
  ref: string;
  campaign: string;
  tranche: string;
  amount: string;
  date: string;
  status: string;
};

/**
 * The campaign's own tranche schedule, with this investor's pro-rata part.
 *
 * The schedule belongs to the campaign's funding application, so it is the
 * same schedule the creator and the administrator see. The investor's share is
 * their commitment over the syndicate's, which is why a share can change as a
 * syndicate fills.
 */
export type TrancheSchedule = {
  campaign: string;
  share: string;
  rows: { no: number; name: string; note: string; amount: number; yours: number; status: string }[];
} | null;

export type DeploymentSummary = {
  committed: number;
  deployed: number;
  awaiting: number;
  calls: DeploymentCall[];
  schedule: TrancheSchedule;
  metrics: { label: string; value: string; sub: string; tone: 'ink' | 'gold' | 'royal' | 'danger' }[];
};

export async function getDeployment(investorId: string): Promise<DeploymentSummary> {
  await connectToDatabase();

  const commitments = await Commitment.find({
    investor: investorId,
    status: { $in: ['Signed', 'Deploying', 'Repaying', 'Settled'] },
  }).lean();

  const [calls, campaigns, ledger] = await Promise.all([
    Transaction.find({ investor: investorId, kind: 'Capital call' }).sort({ at: -1 }).lean(),
    Campaign.find({ _id: { $in: commitments.map((c) => c.campaign) } })
      .select('name')
      .lean(),
    ledgerByCommitment(commitments.map((c) => c._id)),
  ]);
  const named = new Map(campaigns.map((c) => [String(c._id), c.name]));

  const committed = commitments.reduce((n, c) => n + (c.committed ?? 0), 0);
  const deployed = commitments.reduce((n, c) => n + totalsOf(ledger, c._id).deployed, 0);

  return {
    committed,
    deployed,
    awaiting: Math.max(0, committed - deployed),
    schedule: await trancheSchedule(commitments, named),
    calls: calls.map((c) => ({
      ref: c.ref,
      campaign: named.get(String(c.campaign)) ?? 'Campaign',
      tranche: c.tranche ? `Tranche ${c.tranche}` : 'Call',
      amount: money(c.amount),
      date: day(c.at),
      status: c.status,
    })),
    metrics: [
      { label: 'Committed', value: money(committed), sub: 'Signed commitments', tone: 'ink' },
      {
        label: 'Called and deployed',
        value: money(deployed),
        sub: 'Released to campaigns',
        tone: 'gold',
      },
      {
        label: 'Awaiting call',
        value: money(Math.max(0, committed - deployed)),
        sub: 'Still with you',
        tone: 'royal',
      },
      {
        label: 'Positions deploying',
        value: String(commitments.filter((c) => c.status === 'Deploying').length),
        sub: 'Capital being released',
        tone: 'danger',
      },
    ],
  };
}

/**
 * The schedule is shown for the position with the most capital in it, because
 * that is the one whose staging matters most to the investor. Where the
 * campaign has no approved funding application there is no schedule at all,
 * and the screen says so rather than inventing stages.
 */
async function trancheSchedule(
  commitments: { _id: unknown; campaign: unknown; committed?: number | null }[],
  named: Map<string, string>,
): Promise<TrancheSchedule> {
  const biggest = [...commitments].sort((a, b) => (b.committed ?? 0) - (a.committed ?? 0))[0];
  if (!biggest) return null;

  const application = await FundingApplication.findOne({ campaign: biggest.campaign }).lean();
  if (!application?.tranches?.length) return null;

  const syndicate = await Commitment.aggregate<{ _id: null; total: number }>([
    {
      $match: {
        campaign: biggest.campaign,
        status: { $in: ['Signed', 'Deploying', 'Repaying', 'Settled'] },
      },
    },
    { $group: { _id: null, total: { $sum: '$committed' } } },
  ]);
  const total = syndicate[0]?.total ?? 0;
  const share = total ? (biggest.committed ?? 0) / total : 0;

  return {
    campaign: named.get(String(biggest.campaign)) ?? 'Campaign',
    share: `${(share * 100).toFixed(1)}%`,
    rows: application.tranches.map((t, i) => ({
      no: t.no ?? i + 1,
      name: t.label ?? `Tranche ${i + 1}`,
      note: t.condition ?? '',
      amount: t.amount ?? 0,
      yours: Math.round((t.amount ?? 0) * share),
      status: t.state ?? 'Scheduled',
    })),
  };
}

/* ------------------------------------------------------------------ */
/* Commitments                                                         */
/* ------------------------------------------------------------------ */

export type CommitmentRow = {
  ref: string;
  campaign: string;
  amount: string;
  indicated: string;
  deadline: string;
  state: string;
  tone: 'warning' | 'neutral' | 'success';
  /*
   * The figures behind the screen's metric rail, which showed four literals —
   * $50,500 indicated, $20,000 awaiting signature — to every investor. Kept as
   * numbers so the rail sums them rather than parsing its own display strings.
   */
  value: number;
  called: number;
};

export async function listCommitments(investorId: string): Promise<CommitmentRow[]> {
  await connectToDatabase();

  const rows = await Commitment.find({ investor: investorId })
    .sort({ status: 1, committed: -1 })
    .lean();
  const campaigns = await Campaign.find({ _id: { $in: rows.map((r) => r.campaign) } })
    .select('name')
    .lean();
  const named = new Map(campaigns.map((c) => [String(c._id), c.name]));

  /*
   * Called capital is not stored on the commitment — it is summed from the
   * position's own ledger entries, so the two can never disagree.
   */
  const byPosition = await ledgerByCommitment(rows.map((r) => r._id));

  return rows.map((r) => {
    const awaiting = r.agreementStatus === 'Awaiting signature';
    return {
      ref: r.ref,
      campaign: named.get(String(r.campaign)) ?? 'Campaign',
      amount: money(r.committed ?? 0),
      indicated: r.signedAt ? day(r.signedAt) : day(r.createdAt),
      deadline: awaiting
        ? `Signature due ${day(r.agreementDue)}`
        : r.signedAt
          ? `Signed ${day(r.signedAt)}`
          : 'Terms not yet issued',
      state: awaiting
        ? 'Awaiting signature'
        : r.agreementStatus === 'Executed'
          ? 'Signed'
          : 'Terms pending',
      tone: awaiting ? 'warning' : r.agreementStatus === 'Executed' ? 'success' : 'neutral',
      value: r.committed ?? 0,
      called: byPosition.get(String(r._id))?.deployed ?? 0,
    };
  });
}

/* ------------------------------------------------------------------ */
/* Documents the investor may see                                      */
/* ------------------------------------------------------------------ */

export type InvestorDoc = {
  name: string;
  campaign: string;
  kind: 'Agreement' | 'Campaign evidence' | 'Statement';
  ref: string;
  status: string;
  tone: 'success' | 'warning' | 'neutral';
  size: string;
  /** Null where there is no file to fetch, which the screen states. */
  id: string | null;
};

export async function listInvestorDocuments(investorId: string): Promise<InvestorDoc[]> {
  await connectToDatabase();

  const commitments = await Commitment.find({ investor: investorId }).lean();
  if (!commitments.length) return [];

  const campaigns = await Campaign.find({ _id: { $in: commitments.map((c) => c.campaign) } })
    .select('name')
    .lean();
  const named = new Map(campaigns.map((c) => [String(c._id), c.name]));

  /*
   * Campaign evidence is only what the creator has released. A document still
   * in review belongs to the creator, so it is not listed here at all rather
   * than listed and refused.
   */
  const evidence = await DocumentFile.find({
    campaign: { $in: commitments.map((c) => c.campaign) },
    status: 'Released',
  })
    .sort({ releasedAt: -1 })
    .lean();

  const docs: InvestorDoc[] = [];

  for (const c of commitments) {
    if (!c.agreementRef) continue;
    const executed = c.agreementStatus === 'Executed';
    docs.push({
      name: 'Participation agreement',
      campaign: named.get(String(c.campaign)) ?? 'Campaign',
      kind: 'Agreement',
      ref: c.agreementRef,
      status: executed ? 'Executed' : 'Awaiting signature',
      tone: executed ? 'success' : 'warning',
      // No signing flow exists yet, so there is no file behind this row.
      size: 'No file',
      id: null,
    });
  }

  for (const d of evidence) {
    docs.push({
      name: d.version > 1 ? `${d.name} · v${d.version}` : d.name,
      campaign: named.get(String(d.campaign)) ?? 'Campaign',
      kind: 'Campaign evidence',
      ref: d.ref,
      status: 'Available',
      tone: 'success',
      size: fileSize(d.size ?? 0),
      id: String(d._id),
    });
  }

  for (const c of commitments.filter((x) => x.status === 'Settled')) {
    docs.push({
      name: 'Settlement statement',
      campaign: named.get(String(c.campaign)) ?? 'Campaign',
      kind: 'Statement',
      ref: `STM-${c.ref.replace('CMT-', '')}`,
      status: 'Not issued',
      tone: 'neutral',
      size: 'No file',
      id: null,
    });
  }

  return docs;
}

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

export type InvestorNote = {
  when: string;
  title: string;
  body: string;
  kind: string;
  tone: 'neutral' | 'royal' | 'gold' | 'success' | 'warning' | 'danger';
  unread: boolean;
};

export async function listInvestorNotes(investorId: string): Promise<InvestorNote[]> {
  await connectToDatabase();
  const rows = await Notification.find({ user: investorId }).sort({ createdAt: -1 }).lean();
  return rows.map((n) => ({
    when: ago(n.createdAt),
    title: n.title,
    body: n.body,
    kind: n.kind,
    tone: (n.tone ?? 'neutral') as InvestorNote['tone'],
    unread: !n.read,
  }));
}
