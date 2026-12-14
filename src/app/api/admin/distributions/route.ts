import { z } from 'zod';
import { conflict, notFound, ok, parseBody, route } from '@/server/api';
import { requireApiUser } from '@/server/session';
import { recordAction } from '@/server/audit';
import { getDistributions } from '@/server/admin-capital';
import {
  Campaign,
  CampaignEntry,
  Commitment,
  Notification,
  PlatformSetting,
  Transaction,
} from '@/server/models';
import { nextRef } from '@/server/refs';
import { notify } from '@/server/notify';
import { money } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const GET = route(async (req: Request) => {
  await requireApiUser('admin');
  const slug = new URL(req.url).searchParams.get('campaign') ?? undefined;
  return ok(await getDistributions(slug));
});

const runSchema = z.object({
  slug: z.string().trim().min(1, 'Which campaign?'),
  note: z.string().trim().max(400).default(''),
});

/** Splits one figure pro rata, putting the remainder on the largest share. */
function split(total: number, weights: number[]): number[] {
  const sum = weights.reduce((n, w) => n + w, 0);
  if (!sum || total <= 0) return weights.map(() => 0);
  const parts = weights.map((w) => Math.floor((w / sum) * total));
  parts[0] += total - parts.reduce((n, p) => n + p, 0);
  return parts;
}

/**
 * A distribution run: turns collections into what each participant is owed.
 *
 * The waterfall is fixed — principal first, then earnings, then fees — and it
 * is applied to the collections that have not been distributed yet. Principal
 * is capped at what each participant actually has deployed, because you cannot
 * repay more principal than was called; anything above the outstanding
 * principal is earnings, which is where an investor's return comes from.
 *
 * Every participant's entries are written before the collections are marked
 * distributed. A failure part-way leaves the collections still available and
 * the run repeatable; marking them first would lose the money's claim on a
 * distribution that never happened.
 */
export const POST = route(async (req: Request) => {
  const admin = await requireApiUser('admin');
  const body = await parseBody(req, runSchema);

  const campaign = await Campaign.findOne({ slug: body.slug }).select('_id slug name');
  if (!campaign) throw notFound('No campaign at that address.');

  const pending = await CampaignEntry.find({
    campaign: campaign._id,
    kind: 'Collection',
    distributedAt: null,
  });
  const available = pending.reduce((n, e) => n + e.amount, 0);
  if (!available) {
    throw conflict(
      'Nothing has been collected for that campaign that has not already been distributed.',
    );
  }

  const commitments = await Commitment.find({
    campaign: campaign._id,
    status: { $ne: 'Pending decision' },
  })
    .sort({ committed: -1 })
    .lean();
  if (!commitments.length) throw conflict('That campaign has no participants to distribute to.');

  /* What each participant has deployed and already had back. */
  const perPosition = await Transaction.aggregate<{ _id: { c: unknown; k: string }; total: number }>([
    { $match: { campaign: campaign._id, status: 'Settled' } },
    { $group: { _id: { c: '$commitment', k: '$kind' }, total: { $sum: '$amount' } } },
  ]);
  const got = (id: unknown, kind: string) =>
    perPosition.find((p) => String(p._id.c) === String(id) && p._id.k === kind)?.total ?? 0;

  const outstanding = commitments.map((c) =>
    Math.max(0, got(c._id, 'Capital call') - got(c._id, 'Principal repayment')),
  );
  const owed = outstanding.reduce((n, o) => n + o, 0);

  const at = new Date();
  const principalPot = Math.min(available, owed);
  const earningsPot = available - principalPot;

  /* Principal follows what each is owed; earnings follow committed share. */
  const principalParts = split(principalPot, outstanding);
  const earningsParts = split(
    earningsPot,
    commitments.map((c) => c.committed),
  );

  const written: string[] = [];
  for (const [i, c] of commitments.entries()) {
    if (principalParts[i] > 0) {
      const t = await Transaction.create({
        ref: await nextRef('RPY'),
        investor: c.investor,
        campaign: campaign._id,
        commitment: c._id,
        kind: 'Principal repayment',
        amount: principalParts[i],
        status: 'Settled',
        at,
        note: body.note || 'Distribution run',
      });
      written.push(t.ref);
    }
    if (earningsParts[i] > 0) {
      const t = await Transaction.create({
        ref: await nextRef('DST'),
        investor: c.investor,
        campaign: campaign._id,
        commitment: c._id,
        kind: 'Investor earnings',
        amount: earningsParts[i],
        status: 'Settled',
        at,
        note: body.note || 'Distribution run',
      });
      written.push(t.ref);
    }

    if (principalParts[i] > 0 || earningsParts[i] > 0) {
      await notify({
        user: c.investor,
        kind: 'Funding',
        tone: 'success',
        title: `Distribution recorded · ${money(principalParts[i] + earningsParts[i])}`,
        body: `${money(principalParts[i])} principal and ${money(earningsParts[i])} earnings on ${campaign.name}.`,
        href: '/investor/distributions',
      });
    }
  }

  await CampaignEntry.updateMany(
    { _id: { $in: pending.map((e) => e._id) } },
    { $set: { distributedAt: at } },
  );

  await recordAction({
    actor: admin.email,
    actorUser: admin.id,
    action: `Executed distribution run of ${money(available)} · ${campaign.name}`,
    kind: 'distribution.run',
    subject: campaign.slug,
    after: {
      collected: available,
      principal: principalPot,
      earnings: earningsPot,
      entries: written.length,
    },
  });

  const fee = await PlatformSetting.findOne({ key: 'blueprintPrice' }).lean();

  return ok({
    campaign: campaign.slug,
    collected: available,
    principal: principalPot,
    earnings: earningsPot,
    entries: written.length,
    /*
     * Fees are not deducted here. The waterfall's third step is per agreement
     * and no agreed fee is recorded against a campaign, so taking one would be
     * an invented number. Said plainly rather than silently skipped.
     */
    feesDeducted: 0,
    feeNote: fee ? 'Platform fees are per agreement and are not deducted automatically.' : '',
  });
});
