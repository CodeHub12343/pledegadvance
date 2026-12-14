import { z } from 'zod';
import { badRequest, conflict, notFound, ok, parseBody, route } from '@/server/api';
import { requireApiUser } from '@/server/session';
import { recordAction } from '@/server/audit';
import { getFundingDetail } from '@/server/admin-capital';
import {
  Campaign,
  CampaignEntry,
  Commitment,
  FundingApplication,
  Notification,
  Transaction,
} from '@/server/models';
import { nextRef } from '@/server/refs';
import { notify } from '@/server/notify';
import { money } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const GET = route(async (req: Request) => {
  await requireApiUser('admin');
  const slug = new URL(req.url).searchParams.get('campaign') ?? undefined;
  return ok(await getFundingDetail(slug));
});

const releaseSchema = z.object({
  slug: z.string().trim().min(1, 'Which campaign?'),
  tranche: z.coerce.number().int().min(1),
  action: z.enum(['release', 'hold']),
  reason: z.string().trim().max(400).default(''),
});

/**
 * Releasing a tranche, or holding one.
 *
 * A release writes three things that have to agree: the tranche's new state,
 * one campaign-level deployment for the money leaving the platform, and one
 * capital call per participant, pro rata. The calls are what every investor
 * figure is summed from, so they are written before the tranche is marked
 * released — a failure then leaves the tranche still scheduled and nothing
 * recorded, which an administrator can simply try again.
 *
 * Pro rata splitting puts the remainder on the largest participant rather than
 * dropping it: the parts must sum to the tranche exactly, or the campaign's
 * deployed figure would disagree with the investors' deployed figures.
 */
export const POST = route(async (req: Request) => {
  const admin = await requireApiUser('admin');
  const body = await parseBody(req, releaseSchema);

  const campaign = await Campaign.findOne({ slug: body.slug });
  if (!campaign) throw notFound('No campaign at that address.');

  const application = await FundingApplication.findOne({
    campaign: campaign._id,
    status: 'Approved',
  });
  if (!application) throw conflict('That campaign has no approved funding application.');

  const tranche = application.tranches?.find((t) => t.no === body.tranche);
  if (!tranche) throw notFound(`That application has no tranche ${body.tranche}.`);

  if (body.action === 'hold') {
    if (tranche.state === 'Released') {
      throw conflict(
        `Tranche ${tranche.no} has been released. A release is undone by an adjusting entry, not by holding it.`,
      );
    }
    if (tranche.state === 'Held') throw conflict(`Tranche ${tranche.no} is already held.`);
    if (!body.reason) {
      throw badRequest('Say why it is held.', {
        reason: 'The creator is told this reason. Record it.',
      });
    }

    const before = { state: tranche.state, holdReason: tranche.holdReason };
    tranche.state = 'Held';
    tranche.holdReason = body.reason;
    await application.save();

    await recordAction({
      actor: admin.email,
      actorUser: admin.id,
      action: `Held tranche ${tranche.no} · ${campaign.name}`,
      kind: 'funding.hold',
      subject: campaign.slug,
      before,
      after: { state: 'Held', holdReason: body.reason },
    });

    if (campaign.owner) {
      await notify({
        user: campaign.owner,
        kind: 'Funding',
        tone: 'warning',
        title: `Tranche ${tranche.no} held`,
        body: body.reason,
        href: '/creator/funding',
      });
    }

    return ok({ tranche: tranche.no, state: 'Held', calls: 0 });
  }

  if (tranche.state === 'Released') {
    throw conflict(`Tranche ${tranche.no} has already been released.`);
  }

  /*
   * A release with no syndicate would deploy capital nobody has committed.
   * Refused before anything is written.
   */
  const commitments = await Commitment.find({
    campaign: campaign._id,
    status: { $ne: 'Pending decision' },
  })
    .sort({ committed: -1 })
    .lean();
  if (!commitments.length) {
    throw conflict(
      'No investor has signed into this campaign yet, so there is no one to call capital from.',
    );
  }

  const committed = commitments.reduce((n, c) => n + c.committed, 0);
  if (!committed) throw conflict('The signed commitments on that campaign total zero.');

  const at = new Date();
  const shares = commitments.map((c) => Math.floor((c.committed / committed) * tranche.amount));
  /* The remainder lands on the largest participant so the parts sum exactly. */
  shares[0] += tranche.amount - shares.reduce((n, a) => n + a, 0);

  const calls: string[] = [];
  for (const [i, c] of commitments.entries()) {
    if (shares[i] <= 0) continue;
    const created = await Transaction.create({
      ref: await nextRef('CAL'),
      investor: c.investor,
      campaign: campaign._id,
      commitment: c._id,
      kind: 'Capital call',
      amount: shares[i],
      status: 'Settled',
      at,
      tranche: tranche.no,
      note: `Tranche ${tranche.no} · ${tranche.label}`,
    });
    calls.push(created.ref);
  }

  const deployment = await CampaignEntry.create({
    ref: await nextRef('TRN'),
    campaign: campaign._id,
    campaignName: campaign.name,
    party: 'Creator',
    kind: 'Deployment',
    amount: tranche.amount,
    at,
    tranche: tranche.no,
    note: `Tranche ${tranche.no} released · ${tranche.label}`,
  });

  const before = { state: tranche.state };
  tranche.state = 'Released';
  tranche.holdReason = '';
  await application.save();

  /*
   * The campaign's own deployed figure is a cached roll-up for the public
   * listing, so it is recomputed from the calls rather than incremented.
   */
  const settled = await Transaction.aggregate<{ _id: null; total: number }>([
    { $match: { campaign: campaign._id, kind: 'Capital call', status: 'Settled' } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  campaign.deployed = settled[0]?.total ?? 0;
  await campaign.save();

  await recordAction({
    actor: admin.email,
    actorUser: admin.id,
    action: `Released tranche ${tranche.no} at ${money(tranche.amount)} · ${campaign.name}`,
    kind: 'funding.release',
    subject: campaign.slug,
    before,
    after: { state: 'Released', amount: tranche.amount, calls: calls.length },
  });

  if (campaign.owner) {
    await notify({
      user: campaign.owner,
      kind: 'Funding',
      tone: 'success',
      title: `Tranche ${tranche.no} released at ${money(tranche.amount)}`,
      body: `Capital called from ${calls.length} participant${calls.length === 1 ? '' : 's'} pro rata.`,
      href: '/creator/funding',
    });
  }

  return ok({
    tranche: tranche.no,
    state: 'Released',
    amount: tranche.amount,
    deployment: deployment.ref,
    calls: calls.length,
    callRefs: calls,
  });
});
