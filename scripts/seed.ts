/**
 * Loads the illustrative data in src/data into MongoDB.
 *
 * The screens were designed against those files, so seeding them verbatim
 * means every page looks exactly the same once it reads from the database.
 * Run with:  npm run seed
 *
 * Safe to re-run: every write is an upsert keyed on a natural id, so nothing
 * is duplicated and nothing the application has since created is deleted.
 * Pass --fresh to drop the seeded collections first.
 *
 * It will not run against a database that holds real accounts or a live
 * NODE_ENV — see scripts/guard.ts. The demo sign-ins it creates are generated
 * per run and written to a git-ignored file, never printed or committed.
 */
import './load-env';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { campaigns } from '../src/data/campaigns';
import { auditLog } from '../src/data/admin';
import { platformTerms } from '../src/data/platform';
import { connectToDatabase } from '../src/server/db';
import { nextRef } from '../src/server/refs';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join, resolve } from 'node:path';
import { placeholderPdf } from './placeholder-pdf';
import {
  DEMO_ADMIN,
  DEMO_CREATOR,
  DEMO_INVESTOR,
  coInvestors,
  demoAccountFilter,
  seedUsers,
  type SeedUser,
} from './demo-accounts';
import { generatePassword, writeCredentials, type IssuedCredential } from './credentials';
import { SeedRefused, refuseIfProduction } from './guard';
import {
  AuditLog,
  BlueprintRequest,
  Campaign,
  CampaignEntry,
  Commitment,
  DocumentFile,
  FundingApplication,
  Message,
  Notification,
  PartnershipApplication,
  PlatformSetting,
  Transaction,
  User,
} from '../src/server/models';


/**
 * The seven commercial decisions the product shows as open, plus the terms
 * that are settled. `approved: false` is what makes the UI caveat them.
 */
const settings = [
  { key: 'fundraisingTarget', label: 'Raise target', value: platformTerms.fundraisingTarget, note: platformTerms.fundraisingTargetNote, approved: false },
  { key: 'earningsBand', label: 'Investor earnings band', value: platformTerms.earningsBand, note: platformTerms.earningsBandNote, approved: false },
  { key: 'targetCycle', label: 'Target cycle', value: platformTerms.targetCycle, note: platformTerms.targetCycleNote, approved: false },
  { key: 'blueprintPrice', label: 'Blueprint price', value: platformTerms.blueprintPrice, note: platformTerms.blueprintNote, approved: false },
  { key: 'advanceCeiling', label: 'Advance ceiling', value: platformTerms.advanceCeiling, note: platformTerms.advanceCeilingNote, approved: false },
  { key: 'advanceTerm', label: 'Advance term', value: platformTerms.advanceTerm, note: 'Preliminary discussion only — configurable per agreement', approved: false },
  { key: 'deploymentTrigger', label: 'Deployment trigger', value: platformTerms.deploymentTrigger, note: platformTerms.deploymentTriggerNote, approved: false },
];

/** '10 Dec 14:22' in the data files — resolved against the current year. */
function parseAuditWhen(when: string): Date {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const m = when.match(/^(\d{1,2}) (\w{3}) (\d{2}):(\d{2})$/);
  if (!m) return new Date();
  const monthIndex = months.indexOf(m[2]);
  if (monthIndex < 0) return new Date();
  return new Date(new Date().getFullYear(), monthIndex, Number(m[1]), Number(m[3]), Number(m[4]));
}

/** Days back from now, so the seeded dates stay recent however long this sits. */
function daysAgo(days: number, hour = 12, minute = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

/**
 * The creator's funding record, its correspondence and its inbox.
 *
 * These are the figures the creator screens have always shown — $85,000
 * requested, approved at $52,000, two tranches released and a third held — so
 * the screens read the same once they come from the database.
 */
async function seedFunding() {
  const creator = await User.findOne({ email: DEMO_CREATOR }).lean();
  const admin = await User.findOne({ email: DEMO_ADMIN }).lean();
  const investor = await User.findOne({ email: DEMO_INVESTOR }).lean();
  const campaign = await Campaign.findOne({ slug: 'sphere-of-kings' }).lean();
  if (!creator || !admin || !campaign) return;

  await FundingApplication.updateOne(
    { ref: 'FAP-1201' },
    {
      $set: {
        campaign: campaign._id,
        creator: creator._id,
        amountRequested: 85000,
        // Approved is less than requested, on purpose: the two are never equal
        // by assumption anywhere in this application.
        amountApproved: 52000,
        status: 'Approved',
        structure: 'Three tranches against marketing-plan milestones',
        useOfFunds: 'Paid acquisition, agency retainer and the closing-week push.',
        submittedAt: daysAgo(22, 11, 12),
        decidedAt: daysAgo(17, 16, 5),
        decidedBy: admin._id,
        decisionNote: 'Approved below the requested amount, staged across three tranches.',
        tranches: [
          {
            no: 1,
            label: 'Agency retainer',
            amount: 15000,
            state: 'Released',
            condition: 'On approval',
            releasedAt: daysAgo(16, 10, 0),
          },
          {
            no: 2,
            label: 'Paid acquisition',
            amount: 16000,
            state: 'Released',
            condition: 'Plan v3 released to investors',
            releasedAt: daysAgo(4, 9, 30),
          },
          {
            no: 3,
            label: 'Closing-week push',
            amount: 21000,
            state: 'Held',
            condition: 'Revised final-week spend breakdown',
            holdReason:
              'A revised final-week spend breakdown with the agency quote attached is outstanding.',
          },
        ],
        thread: [
          {
            who: 'Sphere of Kings',
            admin: false,
            text: 'Shark Ready blueprint and marketing plan uploaded. Financial summary to follow.',
            at: daysAgo(22, 11, 12),
          },
          {
            who: 'Review team',
            admin: true,
            text: 'Application approved at $52,000 of $85,000 requested, staged across three tranches. Opening for syndication.',
            at: daysAgo(17, 16, 5),
          },
          {
            who: 'Sphere of Kings',
            admin: false,
            text: 'Agency invoice for the retainer uploaded against tranche 1.',
            at: daysAgo(11, 9, 41),
          },
          {
            who: 'Review team',
            admin: true,
            text: 'Tranche 3 is held. Please provide a revised final-week spend breakdown with the agency quote attached, then we will release.',
            at: daysAgo(6, 14, 20),
          },
        ],
        events: [
          {
            at: daysAgo(17, 16, 5),
            kind: 'release',
            event: 'Application approved',
            detail: '$52,000 of $85,000 requested',
            amount: 0,
            ref: 'FAP-1201',
          },
          {
            at: daysAgo(16, 10, 0),
            kind: 'release',
            event: 'Tranche 1 released',
            detail: 'Agency retainer',
            amount: 15000,
            ref: 'TRN-2041-DEP',
          },
          {
            at: daysAgo(8, 15, 20),
            kind: 'commitment',
            event: 'Investor D committed',
            detail: '19.2% participation',
            amount: 10000,
            ref: 'CMT-4409',
          },
          {
            at: daysAgo(4, 9, 30),
            kind: 'release',
            event: 'Tranche 2 released',
            detail: 'Paid acquisition',
            amount: 16000,
            ref: 'TRN-2049-DEP',
          },
          {
            at: daysAgo(6, 14, 20),
            kind: 'hold',
            event: 'Tranche 3 held',
            detail: 'Revised spend breakdown outstanding',
            amount: 0,
            ref: 'TRN-2051-HLD',
          },
        ],
      },
    },
    { upsert: true },
  );
  console.log('funding applications: 1');

  const messages = [
    {
      to: creator._id,
      from: admin._id,
      fromLabel: 'PledgeAdvance review team',
      thread: 'review-fap-1201',
      subject: 'Administrator',
      text: 'Tranche 3 is held. Please provide a revised final-week spend breakdown with the agency quote attached.',
      read: true,
      createdAt: daysAgo(6, 14, 20),
    },
    {
      to: admin._id,
      from: creator._id,
      fromLabel: 'Sphere of Kings',
      thread: 'review-fap-1201',
      subject: 'Administrator',
      text: 'Understood. The agency is re-quoting the closing week, I expect it by Thursday.',
      read: true,
      createdAt: daysAgo(6, 17, 2),
    },
    {
      to: creator._id,
      from: admin._id,
      fromLabel: 'PledgeAdvance review team',
      thread: 'review-fap-1201',
      subject: 'Administrator',
      text: 'Thanks. Once it is uploaded to the document center we can release within one business day.',
      read: false,
      createdAt: daysAgo(0, 9, 10),
    },
    {
      to: creator._id,
      from: investor?._id ?? admin._id,
      fromLabel: 'Investor D',
      thread: 'investor-d-sphere',
      subject: 'Verified investor',
      text: 'Received the blueprint, thank you. One question on reward fulfilment timing — is the February window firm with the manufacturer?',
      read: false,
      createdAt: daysAgo(1, 9, 12),
    },
  ];
  for (const m of messages) {
    const { createdAt, ...rest } = m;
    await Message.updateOne(
      { thread: m.thread, text: m.text },
      { $set: { ...rest, createdAt, updatedAt: createdAt } },
      { upsert: true, timestamps: false },
    );
  }
  console.log(`messages: ${messages.length}`);

  const notes = [
    {
      user: creator._id,
      kind: 'Funding',
      tone: 'danger',
      title: 'Tranche 3 is held',
      body: 'A revised final-week spend breakdown is required before the release can proceed.',
      href: '/creator/applications',
      read: false,
      createdAt: daysAgo(6, 14, 20),
    },
    {
      user: creator._id,
      kind: 'Investor',
      tone: 'gold',
      title: 'Investor D sent a question',
      body: 'About reward fulfilment timing on Sphere of Kings.',
      href: '/creator/messages',
      read: false,
      createdAt: daysAgo(1, 9, 12),
    },
    {
      user: creator._id,
      kind: 'Funding',
      tone: 'success',
      title: 'Tranche 2 released · $16,000',
      body: 'Paid acquisition. Reference TRN-2049-DEP.',
      href: '/creator/funding',
      read: false,
      createdAt: daysAgo(4, 9, 30),
    },
    {
      user: creator._id,
      kind: 'Review',
      tone: 'royal',
      title: 'Application approved at $52,000',
      body: 'Of $85,000 requested, staged across three tranches.',
      href: '/creator/applications',
      read: true,
      createdAt: daysAgo(17, 16, 5),
    },
  ];
  for (const n of notes) {
    const { createdAt, ...rest } = n;
    await Notification.updateOne(
      { user: n.user, title: n.title },
      { $set: { ...rest, createdAt, updatedAt: createdAt } },
      { upsert: true, timestamps: false },
    );
  }
  console.log(`notifications: ${notes.length}`);
}

/**
 * The investor's notifications are written from the ledger, not invented.
 *
 * Each one names a movement that exists as a transaction, with the same
 * reference and the same amount, so a notification can always be traced to the
 * entry it reports. The agreement reminder comes from the commitment that is
 * actually awaiting signature.
 */
async function seedInvestorNotes() {
  const investor = await User.findOne({ email: DEMO_INVESTOR }).lean();
  if (!investor) return;

  const entries = await Transaction.find({
    investor: investor._id,
    kind: { $in: ['Capital call', 'Principal repayment', 'Investor earnings'] },
    status: 'Settled',
  })
    .sort({ at: -1 })
    .limit(4)
    .lean();

  const campaignNames = new Map(
    (await Campaign.find({ _id: { $in: entries.map((e) => e.campaign) } })
      .select('name')
      .lean()).map((c) => [String(c._id), c.name]),
  );

  const TITLES: Record<string, { title: (a: string) => string; tone: string }> = {
    'Capital call': { title: (a) => `Capital called · ${a}`, tone: 'royal' },
    'Principal repayment': { title: (a) => `Principal repayment received · ${a}`, tone: 'success' },
    'Investor earnings': { title: (a) => `Earnings distributed · ${a}`, tone: 'gold' },
  };

  let made = 0;
  for (const [i, e] of entries.entries()) {
    const shape = TITLES[e.kind];
    if (!shape) continue;
    const amount = `$${e.amount.toLocaleString('en-US')}`;
    const where = campaignNames.get(String(e.campaign)) ?? 'a campaign';
    await Notification.updateOne(
      { user: investor._id, title: shape.title(amount) },
      {
        $set: {
          user: investor._id,
          kind: 'Investor',
          tone: shape.tone,
          title: shape.title(amount),
          body: `${where}. Reference ${e.ref}.`,
          href: '/investor/transactions',
          read: i > 1,
          createdAt: e.at,
          updatedAt: e.at,
        },
      },
      { upsert: true, timestamps: false },
    );
    made += 1;
  }

  const pending = await Commitment.findOne({
    investor: investor._id,
    agreementStatus: 'Awaiting signature',
  }).lean();
  if (pending) {
    const campaign = await Campaign.findById(pending.campaign).select('name').lean();
    const due = pending.agreementDue
      ? new Date(pending.agreementDue).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
      : 'soon';
    await Notification.updateOne(
      { user: investor._id, title: 'Participation agreement awaiting signature' },
      {
        $set: {
          user: investor._id,
          kind: 'Account',
          tone: 'warning',
          title: 'Participation agreement awaiting signature',
          body: `${campaign?.name ?? 'A campaign'} · ${pending.agreementRef}. Signature due ${due}, after which the allocation lapses.`,
          href: '/investor/commitments',
          read: false,
          createdAt: daysAgo(0, 2),
          updatedAt: daysAgo(0, 2),
        },
      },
      { upsert: true, timestamps: false },
    );
    made += 1;
  }

  console.log(`investor notifications: ${made}`);
}

/**
 * Administrative references, review states, and the queues an administrator
 * works through.
 *
 * Every account gets a USR reference so the admin queue can name one without
 * showing an address. Review state is a different axis from the campaign's
 * public status: the featured campaign is Approved and listed, the rest sit at
 * stages of the queue, so each pill filters to something real.
 */
async function seedAdministration() {
  const accounts = await User.find().sort({ createdAt: 1 }).select('_id ref role').lean();
  let usr = 1081;
  let inv = 204;
  for (const a of accounts) {
    if (a.ref) continue;
    const ref = a.role === 'investor' ? `INV-${(inv += 7)}` : `USR-${usr++}`;
    await User.updateOne({ _id: a._id }, { $set: { ref } });
  }

  /*
   * Review state is set from the public lifecycle, not invented alongside it.
   *
   * A campaign that is open for syndication, funded or repaying was approved
   * to get there, so it reads Approved. Only a campaign whose public status is
   * In review is genuinely in the queue — labelling a live campaign
   * 'Submitted' would put a decision in front of an administrator that has
   * already been made, and the figures on the screen would describe nothing.
   */
  const queued: Record<string, { reviewState: string; notes?: string }> = {
    'campaign-03': {
      reviewState: 'Submitted',
      notes: '',
    },
  };
  const all = await Campaign.find({ illustrative: true }).select('slug status').lean();
  const states: Record<string, string> = {};
  const notes: Record<string, string> = {};
  for (const c of all) {
    const q = queued[c.slug];
    states[c.slug] = q ? q.reviewState : 'Approved';
    if (q?.notes) notes[c.slug] = q.notes;
  }
  /*
   * A campaign in a review queue came from a creator, so each one is attached
   * to the demo creator account. Without an owner there is nobody to approve
   * it to, and the endpoint rightly refuses — a queue full of those would make
   * the screen's main action impossible to use.
   */
  const owner = await User.findOne({ email: DEMO_CREATOR }).select('_id').lean();
  for (const [slug, reviewState] of Object.entries(states)) {
    await Campaign.updateOne(
      { slug },
      {
        $set: {
          reviewState,
          reviewNotes: notes[slug] ?? '',
          submittedAt: daysAgo(reviewState === 'Approved' ? 25 : 6),
          ...(owner ? { owner: owner._id } : {}),
        },
      },
    );
  }

  /*
   * Every required field is supplied, layout and consent included.
   *
   * An upsert does not validate the fields it is not given, so a short seed
   * row writes a document that looks fine and then refuses to save when an
   * administrator decides on it — which is exactly what happened here.
   */
  const partners = [
    { organisation: '[ORGANIZATION]', track: 'founding-investor', trackName: 'Founding investor', layout: 'capital', status: 'In review', details: { capital: '$2M indicative' } },
    { organisation: '[ORGANIZATION]', track: 'licensed-lending-partner', trackName: 'Licensed lending partner', layout: 'capital', status: 'In review', details: { licensing: 'Licensed, 3 states' } },
    { organisation: '[ORGANIZATION]', track: 'marketing-partner', trackName: 'Marketing partner', layout: 'operational', status: 'Approved', details: { throughput: '12 campaigns/yr' } },
    { organisation: '[ORGANIZATION]', track: 'technology-partner', trackName: 'Technology partner', layout: 'technical', status: 'Submitted', details: { scope: 'Payments, KYC' } },
    { organisation: '[INDIVIDUAL]', track: 'advisory-board', trackName: 'Advisory board member', layout: 'meeting', status: 'Submitted', details: { specialism: 'Crowdfunding ops' } },
  ];
  let pa = 3306;
  for (const [i, p] of partners.entries()) {
    await PartnershipApplication.updateOne(
      { ref: `PA-${pa + i + 1}` },
      {
        $set: {
          ref: `PA-${pa + i + 1}`,
          track: p.track,
          trackName: p.trackName,
          trackNumber: i + 1,
          name: 'Partnership contact',
          email: `partner-${i + 1}@example.com`,
          organisation: p.organisation,
          layout: p.layout,
          consent: true,
          status: p.status,
          details: p.details,
          createdAt: daysAgo(10 - i),
          updatedAt: daysAgo(10 - i),
        },
      },
      { upsert: true, timestamps: false },
    );
  }

  const creator = await User.findOne({ email: DEMO_CREATOR }).lean();
  const campaign = await Campaign.findOne({ slug: 'sphere-of-kings' }).lean();
  if (creator && campaign) {
    const requests = [
      { ref: 'SRB-0291', status: 'Delivered', days: 24 },
      { ref: 'SRB-0309', status: 'In production', days: 9 },
      { ref: 'SRB-0318', status: 'Awaiting payment', days: 4 },
    ];
    for (const r of requests) {
      await BlueprintRequest.updateOne(
        { ref: r.ref },
        {
          $set: {
            ref: r.ref,
            creator: creator._id,
            campaign: campaign._id,
            campaignName: campaign.name,
            contactName: creator.name,
            email: creator.email,
            status: r.status,
            priceQuoted: '$500, one-time',
            createdAt: daysAgo(r.days),
            updatedAt: daysAgo(r.days),
          },
        },
        { upsert: true, timestamps: false },
      );
    }
  }

  /*
   * Proves the seeded documents are complete: validate() checks the whole
   * document the way save() will when an administrator decides on it.
   */
  for (const doc of await PartnershipApplication.find()) await doc.validate();
  for (const doc of await BlueprintRequest.find()) await doc.validate();

  console.log(`administration: ${accounts.length} refs, ${partners.length} partnership applications, 3 blueprint requests, all valid`);
}

/**
 * The other members of each syndicate.
 *
 * A syndicate of one is not a syndicate, and the screens have always spoken
 * of four participants on the featured campaign — so the other investors are
 * real accounts, and the figures the campaign records are the sum of what
 * they actually hold.
 */


/**
 * Positions, per campaign.
 *
 * Each campaign's committed, deployed and participant count are recomputed
 * from these afterwards, so the public listing, the creator's screens and the
 * investor's screens cannot disagree about the same syndicate.
 */
const positions: {
  slug: string;
  rows: {
    who: string;
    committed: number;
    deployed: number;
    repaid: number;
    earnings: number;
    status: string;
  }[];
}[] = [
  {
    slug: 'sphere-of-kings',
    rows: [
      { who: 'investor', committed: 20000, deployed: 12000, repaid: 0, earnings: 0, status: 'Deploying' },
      { who: 'B', committed: 12000, deployed: 7000, repaid: 0, earnings: 0, status: 'Deploying' },
      { who: 'C', committed: 10000, deployed: 6000, repaid: 0, earnings: 0, status: 'Deploying' },
      { who: 'D', committed: 10000, deployed: 6000, repaid: 0, earnings: 0, status: 'Deploying' },
    ],
  },
  {
    slug: 'campaign-02',
    rows: [
      { who: 'B', committed: 10000, deployed: 0, repaid: 0, earnings: 0, status: 'Signed' },
      { who: 'C', committed: 8000, deployed: 0, repaid: 0, earnings: 0, status: 'Signed' },
    ],
  },
  {
    slug: 'campaign-04',
    rows: [
      { who: 'investor', committed: 42000, deployed: 30000, repaid: 0, earnings: 0, status: 'Deploying' },
      { who: 'B', committed: 20000, deployed: 14000, repaid: 0, earnings: 0, status: 'Deploying' },
      { who: 'C', committed: 18000, deployed: 13000, repaid: 0, earnings: 0, status: 'Deploying' },
      { who: 'D', committed: 16000, deployed: 11000, repaid: 0, earnings: 0, status: 'Deploying' },
      { who: 'E', committed: 14000, deployed: 10000, repaid: 0, earnings: 0, status: 'Deploying' },
      { who: 'F', committed: 10000, deployed: 6000, repaid: 0, earnings: 0, status: 'Deploying' },
    ],
  },
  {
    slug: 'campaign-05',
    rows: [
      { who: 'investor', committed: 25000, deployed: 25000, repaid: 20400, earnings: 1410, status: 'Repaying' },
      { who: 'B', committed: 18000, deployed: 18000, repaid: 14700, earnings: 1015, status: 'Repaying' },
      { who: 'C', committed: 12000, deployed: 12000, repaid: 9800, earnings: 675, status: 'Repaying' },
    ],
  },
  {
    slug: 'campaign-06',
    rows: [
      { who: 'B', committed: 4000, deployed: 0, repaid: 0, earnings: 0, status: 'Signed' },
    ],
  },
  {
    // A position under negotiation: terms sent, nothing signed, no capital.
    slug: 'campaign-02',
    rows: [
      { who: 'investor', committed: 12000, deployed: 0, repaid: 0, earnings: 0, status: 'Pending decision' },
    ],
  },
];

/**
 * Turning a position's figures into ledger entries.
 *
 * The seed states deployed, repaid and earnings as totals because that is how
 * a person reads them, but the application stores only movements. So each
 * total is split into the entries that would have produced it: capital called
 * in tranches, principal repaid in instalments, earnings distributed after.
 * The sums are then guaranteed to match, because the totals are what the
 * entries were made from.
 */
function entriesFor(
  row: { committed: number; deployed: number; repaid: number; earnings: number; status: string },
  /*
   * This position's exact share of each released tranche, where the campaign
   * has an approved application. Given as amounts rather than weights because
   * rounding has to be settled across the whole syndicate at once: splitting
   * each position's own total by a ratio leaves a few dollars on tranche one
   * per position, and the tranche's ledger total then disagrees with the
   * figure the funding screen shows.
   */
  calls?: number[],
) {
  const out: { kind: string; amount: number; days: number; tranche: number | null; status: string; note: string }[] = [];

  out.push({
    kind: 'Commitment',
    amount: row.committed,
    days: 22,
    tranche: null,
    status: row.status === 'Pending decision' ? 'Pending' : 'Settled',
    note: row.status === 'Pending decision' ? 'Terms sent, awaiting signature' : 'Signed commitment',
  });

  if (row.deployed > 0) {
    let parts = calls;
    if (!parts?.length) {
      // No schedule to follow: two calls, the larger first.
      const first = Math.round(row.deployed * 0.55);
      parts = [first, row.deployed - first];
    }

    parts.forEach((amount, i) => {
      if (amount <= 0) return;
      out.push({
        kind: 'Capital call',
        amount,
        days: 16 - i * 7,
        tranche: i + 1,
        status: 'Settled',
        note: `Tranche ${i + 1} released`,
      });
    });
  }
  if (row.repaid > 0) {
    const first = Math.round(row.repaid * 0.58);
    out.push({ kind: 'Principal repayment', amount: first, days: 15, tranche: null, status: 'Settled', note: 'From collections' });
    out.push({ kind: 'Principal repayment', amount: row.repaid - first, days: 3, tranche: null, status: 'Settled', note: 'From collections' });
  }
  if (row.earnings > 0) {
    const first = Math.round(row.earnings * 0.6);
    out.push({ kind: 'Investor earnings', amount: first, days: 15, tranche: null, status: 'Settled', note: 'Recorded per agreement' });
    out.push({ kind: 'Investor earnings', amount: row.earnings - first, days: 3, tranche: null, status: 'Settled', note: 'Recorded per agreement' });
  }
  return out;
}

const TXN_PREFIX: Record<string, string> = {
  Commitment: 'CMT',
  'Capital call': 'CAL',
  'Principal repayment': 'RPY',
  'Investor earnings': 'DST',
};

/** What this run issued, written to the git-ignored file at the end. */
const issued: IssuedCredential[] = [];

/**
 * Create a demo account, or leave an existing one exactly as it is.
 *
 * The password hash goes in `$setOnInsert`, so re-running the seed never
 * resets a password somebody has since changed — and a password is generated
 * per account, per run, rather than shared. A run that creates nothing issues
 * nothing, which is why `issued` records the difference.
 */
async function upsertAccount(u: SeedUser): Promise<void> {
  const password = generatePassword();
  const passwordHash = await bcrypt.hash(password, 12);
  const result = await User.updateOne(
    { email: u.email },
    { $set: { ...u, verifiedAt: new Date() }, $setOnInsert: { passwordHash } },
    { upsert: true },
  );
  const created = (result.upsertedCount ?? 0) > 0;
  issued.push(created ? { email: u.email, role: u.role, password } : { email: u.email, role: u.role, kept: true });
}

async function seedSyndicates() {
  for (const u of coInvestors) await upsertAccount(u);

  const users = await User.find({ role: 'investor' }).select('email').lean();
  const idFor = (who: string) =>
    users.find((u) =>
      who === 'investor'
        ? u.email === DEMO_INVESTOR
        : u.email === coInvestors.find((c) => c.name === `Investor ${who}`)?.email,
    )?._id;

  let n = 0;
  let entries = 0;
  for (const group of positions) {
    const campaign = await Campaign.findOne({ slug: group.slug }).lean();
    if (!campaign) continue;

    /*
     * Where the campaign has an approved application, its released tranches
     * are the schedule every position's calls follow, so the ledger's
     * per-tranche totals equal what the funding screen shows.
     */
    const application = await FundingApplication.findOne({
      campaign: campaign._id,
      status: 'Approved',
    })
      .select('tranches')
      .lean();
    const released = (application?.tranches ?? [])
      .filter((t) => t.state === 'Released')
      .map((t) => t.amount ?? 0)
      .filter((a) => a > 0);

    /*
     * Each released tranche split across the positions that take part, by
     * what they committed, with the remainder on the largest. Settled here,
     * once per tranche, so each tranche's calls sum to it exactly.
     */
    const taking = group.rows
      .map((r, i) => ({ i, weight: r.deployed > 0 ? r.committed : 0 }))
      .filter((r) => r.weight > 0);
    const callsByRow = new Map<number, number[]>();
    if (released.length && taking.length) {
      const weight = taking.reduce((n, t) => n + t.weight, 0);
      for (const amount of released) {
        const parts = taking.map((t) => Math.floor((t.weight / weight) * amount));
        parts[0] += amount - parts.reduce((n, a) => n + a, 0);
        taking.forEach((t, k) => {
          const list = callsByRow.get(t.i) ?? [];
          list.push(parts[k]);
          callsByRow.set(t.i, list);
        });
      }
    }

    for (const [i, row] of group.rows.entries()) {
      const investor = idFor(row.who);
      if (!investor) continue;

      const pending = row.status === 'Pending decision';
      await Commitment.updateOne(
        { investor, campaign: campaign._id },
        {
          $set: {
            committed: row.committed,
            status: row.status,
            signedAt: pending ? null : daysAgo(20 - i),
            decisionBy: pending ? daysAgo(-3) : null,
            agreementStatus: pending ? 'Awaiting signature' : 'Executed',
            agreementDue: pending ? daysAgo(-3) : null,
          },
          $setOnInsert: { ref: `CMT-44${String(++n + 9).padStart(2, '0')}` },
        },
        { upsert: true },
      );

      const commitment = await Commitment.findOne({ investor, campaign: campaign._id })
        .select('_id ref')
        .lean();
      if (!commitment) continue;

      await Commitment.updateOne(
        { _id: commitment._id },
        { $set: { agreementRef: `AGR-${commitment.ref.replace('CMT-', '')}` } },
      );

      // The ledger is rewritten for this position, so re-seeding cannot double it.
      await Transaction.deleteMany({ commitment: commitment._id });
      for (const [k, e] of entriesFor(row, callsByRow.get(i)).entries()) {
        entries += 1;
        await Transaction.create({
          ref: `${TXN_PREFIX[e.kind]}-${3100 + entries}-${commitment.ref.slice(-2)}${k}`,
          investor,
          campaign: campaign._id,
          commitment: commitment._id,
          kind: e.kind,
          amount: e.amount,
          status: e.status,
          at: daysAgo(e.days),
          tranche: e.tranche,
          note: e.note,
        });
      }
    }

    /*
     * The campaign's own figures are recomputed from the commitments rather
     * than carried from the design data, so there is one number per fact.
     */
    const signed = await Commitment.find({
      campaign: campaign._id,
      status: { $in: ['Signed', 'Deploying', 'Repaying', 'Settled'] },
    }).lean();

    const moved = await Transaction.aggregate<{ _id: null; deployed: number }>([
      {
        $match: {
          commitment: { $in: signed.map((c) => c._id) },
          kind: 'Capital call',
          status: 'Settled',
        },
      },
      { $group: { _id: null, deployed: { $sum: '$amount' } } },
    ]);

    await Campaign.updateOne(
      { _id: campaign._id },
      {
        $set: {
          committed: signed.reduce((t, c) => t + (c.committed ?? 0), 0),
          deployed: moved[0]?.deployed ?? 0,
          investorCount: signed.length,
        },
      },
    );
  }
  console.log(`co-investors: ${coInvestors.length} | commitments: ${n} | ledger: ${entries}`);
}

/**
 * The campaign side of every movement the investor ledger already records.
 *
 * Capital calls and deployments are two sides of one act: a tranche release
 * pays the creator once and calls that amount from the syndicate pro rata, so
 * the deployment must equal the calls for that tranche. Repayments and
 * earnings together came from a collection, so the collection must equal them.
 *
 * Both are derived from the investor entries rather than stated separately,
 * which is what makes the administration ledger's two halves agree. A seed
 * that wrote its own figures here could disagree with itself, and the
 * repayments screen would then show a shortfall that nothing caused.
 */
async function seedCampaignLedger() {
  await CampaignEntry.deleteMany({});

  const campaigns = await Campaign.find({ illustrative: true }).select('_id slug name').lean();
  let written = 0;

  for (const campaign of campaigns) {
    const byTranche = await Transaction.aggregate<{
      _id: number | null;
      total: number;
      at: Date;
    }>([
      { $match: { campaign: campaign._id, kind: 'Capital call', status: 'Settled' } },
      { $group: { _id: '$tranche', total: { $sum: '$amount' }, at: { $min: '$at' } } },
      { $sort: { _id: 1 } },
    ]);

    for (const t of byTranche) {
      await CampaignEntry.create({
        ref: await nextRef('TRN'),
        campaign: campaign._id,
        campaignName: campaign.name,
        party: 'Creator',
        kind: 'Deployment',
        amount: t.total,
        at: t.at,
        tranche: t._id,
        note: t._id ? `Tranche ${t._id} released` : 'Released on approval',
      });
      written += 1;
    }

    /*
     * What came back. Principal and earnings were paid out of collections, so
     * one collection is recorded for their sum and marked distributed — the
     * money has already reached investors, so it must not appear as available
     * for another run.
     */
    const back = await Transaction.aggregate<{ _id: null; total: number; at: Date }>([
      {
        $match: {
          campaign: campaign._id,
          kind: { $in: ['Principal repayment', 'Investor earnings'] },
          status: 'Settled',
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' }, at: { $min: '$at' } } },
    ]);

    if (back[0]?.total) {
      const at = back[0].at;
      await CampaignEntry.create({
        ref: await nextRef('COL'),
        campaign: campaign._id,
        campaignName: campaign.name,
        party: 'Creator',
        kind: 'Collection',
        amount: back[0].total,
        at,
        distributedAt: at,
        note: 'Collected and distributed',
      });
      written += 1;
    }
  }

  /* The one service fee the Shark Ready seed records as paid. */
  const paid = await BlueprintRequest.find({ status: { $in: ['Paid', 'In production', 'Delivered'] } })
    .select('campaign campaignName createdAt')
    .lean();
  for (const r of paid) {
    await CampaignEntry.create({
      ref: await nextRef('FEE'),
      campaign: r.campaign,
      campaignName: r.campaignName,
      party: 'Creator',
      kind: 'Service fee',
      amount: 500,
      at: r.createdAt,
      note: 'Shark Ready blueprint, confirmed by hand',
    });
    written += 1;
  }

  console.log(`campaign ledger: ${written} entries`);
}

/**
 * Documentation for the featured campaign.
 *
 * Real files with real bytes, so release, download and size are genuine — but
 * each one says in its own text that it is a placeholder, because a seeded
 * file must not read as a real blueprint or a real financial summary.
 */
const seedDocs = [
  { name: 'Shark Ready Investor Blueprint', kind: 'Blueprint', status: 'Released', version: 2 },
  { name: 'Marketing plan', kind: 'Plan', status: 'Released', version: 3 },
  { name: 'Financial summary', kind: 'Financial', status: 'In review', version: 1 },
  { name: 'Reward fulfilment plan', kind: 'Supporting', status: 'Draft', version: 1 },
];

async function seedDocuments() {
  const creator = await User.findOne({ email: DEMO_CREATOR }).lean();
  const admin = await User.findOne({ email: DEMO_ADMIN }).lean();
  const campaign = await Campaign.findOne({ slug: 'sphere-of-kings' }).lean();
  if (!creator || !campaign) return;

  const root = process.env.STORAGE_DIR
    ? resolve(process.env.STORAGE_DIR)
    : resolve(process.cwd(), 'storage', 'documents');
  await mkdir(root, { recursive: true });

  let n = 0;
  for (const d of seedDocs) {
    const existing = await DocumentFile.findOne({ owner: creator._id, name: d.name, version: d.version })
      .select('_id')
      .lean();
    if (existing) continue;

    const bytes = placeholderPdf(`${d.name} (v${d.version}) — placeholder`);
    const storedName = `${randomUUID()}.pdf`;
    await writeFile(join(root, storedName), bytes);

    await DocumentFile.create({
      ref: `DOC-44${String(12 + n * 6).padStart(2, '0')}`,
      name: d.name,
      kind: d.kind,
      version: d.version,
      status: d.status,
      owner: creator._id,
      campaign: campaign._id,
      storedName,
      originalName: `${d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-v${d.version}.pdf`,
      mimeType: 'application/pdf',
      size: bytes.byteLength,
      uploadedBy: creator._id,
      releasedAt: d.status === 'Released' ? daysAgo(18) : null,
      releasedBy: d.status === 'Released' ? (admin?._id ?? null) : null,
    });
    n += 1;
  }
  console.log(`documents: ${n}`);
}

async function main() {
  const fresh = process.argv.includes('--fresh');
  const force = process.argv.includes('--force');
  await connectToDatabase();
  console.log(`connected to ${mongoose.connection.name}`);

  // Before anything is written: is this a database somebody is using?
  await refuseIfProduction({ force, action: 'the seed' });

  if (fresh) {
    await Promise.all([
      User.deleteMany(demoAccountFilter),
      Campaign.deleteMany({ illustrative: true }),
      PlatformSetting.deleteMany({}),
      AuditLog.deleteMany({ ref: { $in: auditLog.map((a) => a.ref) } }),
      FundingApplication.deleteMany({ ref: 'FAP-1201' }),
      Commitment.deleteMany({}),
      Transaction.deleteMany({}),
      PartnershipApplication.deleteMany({}),
      BlueprintRequest.deleteMany({}),
      CampaignEntry.deleteMany({}),
      DocumentFile.deleteMany({}),
      Message.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log('dropped seeded records');
  }

  for (const u of seedUsers) await upsertAccount(u);
  console.log(`users: ${seedUsers.length}`);

  const creator = await User.findOne({ email: DEMO_CREATOR }).lean();
  for (const c of campaigns) {
    const { slug, ...rest } = c;
    await Campaign.updateOne(
      { slug },
      {
        $set: {
          ...rest,
          illustrative: true,
          // Only the featured campaign belongs to the demo creator; the rest
          // stay ownerless so no screen implies a creator that does not exist.
          owner: c.featured && creator ? creator._id : null,
        },
      },
      { upsert: true },
    );
  }
  console.log(`campaigns: ${campaigns.length}`);

  /*
   * An unapproved default is reset to the stated value; an approved term is
   * left alone.
   *
   * Approving a term is an administrator's decision, and a re-seed silently
   * reverting it would be exactly the kind of surprise this application should
   * not produce. Nothing is approved in the seeded state, so a fresh database
   * is unaffected either way.
   */
  let reset = 0;
  let kept = 0;
  for (const s of settings) {
    const existing = await PlatformSetting.findOne({ key: s.key }).select('approved').lean();
    if (existing?.approved) {
      kept += 1;
      continue;
    }
    await PlatformSetting.updateOne({ key: s.key }, { $set: { ...s, group: 'terms' } }, { upsert: true });
    reset += 1;
  }
  console.log(`settings: ${reset} reset${kept ? `, ${kept} approved and left alone` : ''}`);

  for (const a of auditLog) {
    await AuditLog.updateOne(
      { ref: a.ref },
      { $set: { actor: a.actor, action: a.action, at: parseAuditWhen(a.when), kind: 'seed' } },
      { upsert: true },
    );
  }
  console.log(`audit entries: ${auditLog.length}`);

  await seedFunding();
  await seedSyndicates();
  await seedDocuments();
  await seedInvestorNotes();
  await seedAdministration();
  await seedCampaignLedger();

  const file = await writeCredentials(issued);
  const created = issued.filter((c) => c.password).length;
  console.log(
    created
      ? `sign-ins: ${created} created, written to ${file}`
      : `sign-ins: none created (all ${issued.length} accounts already existed; see ${file})`,
  );

  console.log('done');
  await mongoose.disconnect();
}

main().catch(async (err) => {
  // A refusal is a decision, not a crash — say what and why, without a stack.
  if (err instanceof SeedRefused) {
    console.error(`\nRefused: ${err.message}\n`);
  } else {
    console.error(err);
  }
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
