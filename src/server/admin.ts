import { money } from '@/lib/format';
import { connectToDatabase } from './db';
import {
  BlueprintRequest,
  Campaign,
  Commitment,
  ContactMessage,
  DocumentFile,
  FundingApplication,
  PartnershipApplication,
  User,
} from './models';
import { ledgerByCommitment, ledgerForInvestor, totalsOf } from './ledger';

const SHORT: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' };
const day = (d?: Date | null) => (d ? new Date(d).toLocaleDateString('en-GB', SHORT) : '—');

/**
 * An administrator needs to tell accounts apart, not to read everyone's inbox.
 *
 * The queue shows a masked address, which is enough to recognise an account
 * beside its name and reference; the full address is shown only in the manage
 * panel, which an administrator has to open deliberately for one account.
 */
export function maskEmail(email: string) {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '•••';
  return `${local.slice(0, 1)}•••@${domain}`;
}

/* ------------------------------------------------------------------ */
/* Users                                                               */
/* ------------------------------------------------------------------ */

const ROLE_LABEL: Record<string, 'Creator' | 'Investor' | 'Partner' | 'Administrator'> = {
  creator: 'Creator',
  investor: 'Investor',
  partner: 'Partner',
  admin: 'Administrator',
};

const ROLE_COLOUR: Record<string, string> = {
  creator: '#2E1065',
  investor: '#C9961B',
  partner: '#7C3AED',
  admin: '#157F5B',
};

const VERIFICATION_LABEL: Record<string, 'Verified' | 'Pending' | 'Not started'> = {
  verified: 'Verified',
  pending: 'Pending',
  unverified: 'Not started',
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  /** The real address, for the manage panel only. */
  fullEmail: string;
  role: 'Creator' | 'Investor' | 'Partner' | 'Administrator';
  joined: string;
  verification: 'Verified' | 'Pending' | 'Not started';
  status: 'Active' | 'Suspended';
  colour: string;
  ref: string;
};

export type AdminUsers = {
  rows: AdminUser[];
  total: number;
  pendingVerification: number;
};

export async function listUsers(): Promise<AdminUsers> {
  await connectToDatabase();

  const rows = await User.find().sort({ createdAt: 1 }).lean();

  return {
    rows: rows.map((u, i) => ({
      id: String(u._id),
      name: u.name || u.email.split('@')[0],
      email: maskEmail(u.email),
      fullEmail: u.email,
      role: ROLE_LABEL[u.role] ?? 'Creator',
      joined: day(u.createdAt),
      verification: VERIFICATION_LABEL[u.verification ?? 'unverified'] ?? 'Not started',
      status: u.active === false ? 'Suspended' : 'Active',
      colour: ROLE_COLOUR[u.role] ?? '#2E1065',
      ref: u.ref || `USR-${1081 + i}`,
    })),
    total: rows.length,
    pendingVerification: rows.filter((u) => (u.verification ?? 'unverified') !== 'verified').length,
  };
}

/* ------------------------------------------------------------------ */
/* Investors                                                           */
/* ------------------------------------------------------------------ */

export type AdminInvestor = {
  id: string;
  name: string;
  ref: string;
  verification: string;
  committed: number;
  deployed: number;
  positions: number;
  since: string;
  tone: 'success' | 'warning';
};

export async function listInvestors(): Promise<AdminInvestor[]> {
  await connectToDatabase();

  const investors = await User.find({ role: 'investor' }).sort({ createdAt: 1 }).lean();
  const commitments = await Commitment.find({
    investor: { $in: investors.map((i) => i._id) },
    status: { $in: ['Signed', 'Deploying', 'Repaying', 'Settled'] },
  }).lean();
  const ledger = await ledgerByCommitment(commitments.map((c) => c._id));

  return investors.map((u, i) => {
    const mine = commitments.filter((c) => String(c.investor) === String(u._id));
    const verified = (u.verification ?? 'unverified') === 'verified';
    return {
      id: String(u._id),
      name: u.name || maskEmail(u.email),
      ref: u.ref || `INV-${204 + i * 7}`,
      verification: VERIFICATION_LABEL[u.verification ?? 'unverified'] ?? 'Not started',
      committed: mine.reduce((n, c) => n + (c.committed ?? 0), 0),
      deployed: mine.reduce((n, c) => n + totalsOf(ledger, c._id).deployed, 0),
      positions: mine.length,
      since: day(u.createdAt),
      tone: verified ? 'success' : 'warning',
    };
  });
}

/** One investor's totals, for the verification panel. */
export async function investorTotals(investorId: string) {
  return ledgerForInvestor(investorId);
}

/* ------------------------------------------------------------------ */
/* Campaign review                                                     */
/* ------------------------------------------------------------------ */

export type ReviewQueue = 'Submitted' | 'In review' | 'Information requested' | 'Approved';

export type ReviewRow = {
  slug: string;
  name: string;
  creator: string;
  submitted: string;
  sought: number;
  /** Released documentation as a percentage of what a review expects. */
  docs: number;
  queue: ReviewQueue | 'Declined';
  ref: string;
  notes: string;
  approved: number | null;
};

export type ReviewSummary = {
  rows: ReviewRow[];
  metrics: { label: string; value: string; sub: string; tone?: 'danger' | 'gold' }[];
  inQueue: number;
  /*
   * The approved-and-listed panel beside the queue, which read the
   * illustrative campaigns — four names and their pledged totals — on every
   * deployment.
   */
  live: { slug: string; name: string; category: string; closesLabel: string; pledged: number }[];
};

const EXPECTED_DOCUMENTS = ['Blueprint', 'Plan', 'Financial'];

export async function getReviewQueue(): Promise<ReviewSummary> {
  await connectToDatabase();

  /*
   * A draft has not been submitted, so it is not in anyone's queue. Only what
   * a creator has actually sent appears here.
   */
  const campaigns = await Campaign.find({
    draft: { $ne: true },
    reviewState: { $ne: 'Not submitted' },
  })
    .sort({ submittedAt: 1, createdAt: 1 })
    .lean();

  const [creators, released, applications] = await Promise.all([
    User.find({ _id: { $in: campaigns.map((c) => c.owner).filter(Boolean) } })
      .select('name email')
      .lean(),
    DocumentFile.find({ campaign: { $in: campaigns.map((c) => c._id) }, status: 'Released' })
      .select('campaign kind')
      .lean(),
    FundingApplication.find({ campaign: { $in: campaigns.map((c) => c._id) } })
      .select('campaign amountApproved')
      .lean(),
  ]);

  const named = new Map(creators.map((c) => [String(c._id), c.name || maskEmail(c.email)]));
  const approved = new Map(applications.map((a) => [String(a.campaign), a.amountApproved]));

  const kinds = new Map<string, Set<string>>();
  for (const d of released) {
    const key = String(d.campaign);
    kinds.set(key, (kinds.get(key) ?? new Set()).add(d.kind));
  }

  const rows: ReviewRow[] = campaigns.map((c, i) => {
    const have = kinds.get(String(c._id)) ?? new Set();
    return {
      slug: c.slug,
      name: c.name,
      creator: c.owner ? (named.get(String(c.owner)) ?? 'Creator') : 'Creator',
      submitted: day(c.submittedAt ?? c.createdAt),
      sought: c.capitalRequested ?? 0,
      docs: Math.round(
        (EXPECTED_DOCUMENTS.filter((k) => have.has(k)).length / EXPECTED_DOCUMENTS.length) * 100,
      ),
      queue: (c.reviewState ?? 'Submitted') as ReviewRow['queue'],
      ref: `CMP-${1994 + i * 47}`,
      notes: c.reviewNotes ?? '',
      approved: approved.get(String(c._id)) ?? null,
    };
  });

  const count = (q: string) => rows.filter((r) => r.queue === q);
  const oldest = (q: string) => count(q)[0]?.submitted ?? '—';
  const open = rows.filter((r) => r.queue !== 'Approved' && r.queue !== 'Declined');

  /*
   * What is actually approved and listed, for the panel beside the queue. A
   * campaign in review is not live and does not belong here.
   */
  const liveCampaigns = await Campaign.find({
    draft: { $ne: true },
    reviewState: 'Approved',
  })
    .select('slug name category closesLabel pledged')
    .sort({ pledged: -1 })
    .limit(4)
    .lean();

  return {
    rows,
    inQueue: open.length,
    live: liveCampaigns.map((c) => ({
      slug: c.slug,
      name: c.name,
      category: c.category,
      closesLabel: c.closesLabel,
      pledged: c.pledged ?? 0,
    })),
    metrics: [
      {
        label: 'Awaiting first review',
        value: String(count('Submitted').length),
        sub: count('Submitted').length ? `Oldest ${oldest('Submitted')}` : 'Nothing waiting',
        tone: 'danger',
      },
      {
        label: 'In review',
        value: String(count('In review').length),
        sub: count('In review').length ? `Oldest ${oldest('In review')}` : 'Nothing in review',
        tone: 'gold',
      },
      {
        label: 'Information requested',
        value: String(count('Information requested').length),
        sub: 'Waiting on creator',
      },
      {
        // Only what is still being decided. Adding approved campaigns would
        // describe work already done.
        label: 'Capital sought, queue',
        value: money(open.reduce((n, r) => n + r.sought, 0)),
        sub: `${open.length} open`,
        tone: 'gold',
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Funding applications                                                */
/* ------------------------------------------------------------------ */

export type AdminApplication = {
  ref: string;
  campaign: string;
  slug: string;
  requested: number;
  approved: number | null;
  committed: number;
  state: string;
  tone: 'neutral' | 'warning' | 'success' | 'royal' | 'danger';
};

const APPLICATION_TONE: Record<string, AdminApplication['tone']> = {
  Submitted: 'neutral',
  'In review': 'warning',
  Approved: 'success',
  Deploying: 'royal',
  Repaying: 'royal',
  Settled: 'success',
  Declined: 'danger',
};

export type AdminApplicationSummary = {
  rows: AdminApplication[];
  metrics: { label: string; value: string; sub: string; tone?: 'royal' | 'gold' | 'danger' }[];
};

export async function listFundingApplications(): Promise<AdminApplicationSummary> {
  await connectToDatabase();

  const rows = await FundingApplication.find().sort({ createdAt: -1 }).lean();
  const campaigns = await Campaign.find({ _id: { $in: rows.map((r) => r.campaign) } })
    .select('name slug committed')
    .lean();
  const byId = new Map(campaigns.map((c) => [String(c._id), c]));

  const mapped: AdminApplication[] = rows.map((r) => {
    const campaign = byId.get(String(r.campaign));
    return {
      ref: r.ref,
      campaign: campaign?.name ?? 'Campaign',
      slug: campaign?.slug ?? '',
      requested: r.amountRequested ?? 0,
      approved: r.amountApproved ?? null,
      committed: campaign?.committed ?? 0,
      state: r.status ?? 'Submitted',
      tone: APPLICATION_TONE[r.status ?? 'Submitted'] ?? 'neutral',
    };
  });

  const decided = mapped.filter((m) => m.approved !== null);

  return {
    rows: mapped,
    metrics: [
      {
        label: 'Requested',
        value: money(mapped.reduce((n, m) => n + m.requested, 0)),
        sub: `${mapped.length} application${mapped.length === 1 ? '' : 's'}`,
      },
      {
        label: 'Approved',
        value: money(decided.reduce((n, m) => n + (m.approved ?? 0), 0)),
        sub: `${decided.length} decided`,
        tone: 'royal',
      },
      {
        label: 'Awaiting decision',
        value: String(mapped.length - decided.length),
        sub: 'No figure agreed yet',
        tone: 'danger',
      },
      {
        label: 'Committed by investors',
        value: money(mapped.reduce((n, m) => n + m.committed, 0)),
        sub: 'Against approved capital',
        tone: 'gold',
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Partnership applications                                            */
/* ------------------------------------------------------------------ */

export type AdminPartnerApp = {
  id: string;
  applicant: string;
  track: string;
  received: string;
  capacity: string;
  state: string;
  tone: 'neutral' | 'warning' | 'success' | 'danger';
  ref: string;
};

const PARTNER_TONE: Record<string, AdminPartnerApp['tone']> = {
  Submitted: 'neutral',
  'In review': 'warning',
  Approved: 'success',
  Declined: 'danger',
  Withdrawn: 'neutral',
};

/**
 * The capacity line is drawn from whichever field that track asked for, so a
 * lending partner shows its licensing and a marketing partner its throughput.
 * Nothing is invented: where the form asked for none of these, it says so.
 */
const CAPACITY_KEYS = [
  'capital',
  'capacity',
  'licensing',
  'throughput',
  'coverage',
  'specialism',
  'scope',
];

export async function listPartnershipApplications(): Promise<AdminPartnerApp[]> {
  await connectToDatabase();

  const rows = await PartnershipApplication.find().sort({ createdAt: -1 }).lean();

  return rows.map((r) => {
    const details = r.details instanceof Map ? Object.fromEntries(r.details) : (r.details ?? {});
    const capacity =
      CAPACITY_KEYS.map((k) => (details as Record<string, string>)[k]).find(Boolean) ??
      'Not stated on this track';
    return {
      id: String(r._id),
      applicant: r.organisation || r.name,
      track: r.trackName || r.track,
      received: day(r.createdAt),
      capacity,
      state: r.status ?? 'Submitted',
      tone: PARTNER_TONE[r.status ?? 'Submitted'] ?? 'neutral',
      ref: r.ref,
    };
  });
}

/* ------------------------------------------------------------------ */
/* Shark Ready requests                                               */
/* ------------------------------------------------------------------ */

export type AdminBlueprint = {
  id: string;
  creator: string;
  campaign: string;
  requested: string;
  payment: string;
  service: string;
  ref: string;
  tone: 'success' | 'warning' | 'danger' | 'neutral';
};

export async function listBlueprintRequests(): Promise<AdminBlueprint[]> {
  await connectToDatabase();

  const rows = await BlueprintRequest.find().sort({ createdAt: -1 }).lean();
  const creators = await User.find({ _id: { $in: rows.map((r) => r.creator) } })
    .select('name email')
    .lean();
  const named = new Map(creators.map((c) => [String(c._id), c.name || maskEmail(c.email)]));

  return rows.map((r) => {
    const paid = ['Paid', 'In production', 'Delivered'].includes(r.status ?? '');
    return {
      id: String(r._id),
      creator: named.get(String(r.creator)) ?? r.contactName,
      campaign: r.campaignName || 'Campaign',
      requested: day(r.createdAt),
      /*
       * Payment is recorded by an administrator, never taken here: the
       * platform has no payment integration, so this states what someone
       * confirmed rather than what a provider reported.
       */
      payment:
        r.status === 'Cancelled' ? 'Cancelled' : paid ? 'Paid' : 'Awaiting payment',
      /*
       * Cancelled says so in both columns. Derived from the other states it
       * would read 'Not started / Awaiting payment', which describes a request
       * still waiting rather than one that has been stopped.
       */
      service:
        r.status === 'Cancelled'
          ? 'Cancelled'
          : r.status === 'Delivered'
            ? 'Delivered'
            : r.status === 'In production'
              ? 'In preparation'
              : 'Not started',
      ref: r.ref,
      tone:
        r.status === 'Delivered'
          ? 'success'
          : r.status === 'In production'
            ? 'warning'
            : r.status === 'Cancelled'
              ? 'neutral'
              : 'danger',
    };
  });
}

/* ------------------------------------------------------------------ */
/* Contact messages, for the partnerships screen's enquiry count      */
/* ------------------------------------------------------------------ */

export async function countOpenEnquiries() {
  await connectToDatabase();
  return ContactMessage.countDocuments({ status: { $in: ['New', 'In progress'] } });
}
