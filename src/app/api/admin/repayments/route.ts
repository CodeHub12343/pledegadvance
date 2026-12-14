import { z } from 'zod';
import { conflict, notFound, ok, parseBody, route } from '@/server/api';
import { requireApiUser } from '@/server/session';
import { recordAction } from '@/server/audit';
import { getRepayments } from '@/server/admin-capital';
import { Campaign, CampaignEntry } from '@/server/models';
import { nextRef } from '@/server/refs';
import { money } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  await requireApiUser('admin');
  return ok(await getRepayments());
});

const amount = z
  .union([z.string(), z.number()])
  .transform((v) => (typeof v === 'number' ? v : Number(v.replace(/[^0-9.]/g, '')) || 0))
  .pipe(z.number().min(1, 'Record the amount collected.'));

const collectionSchema = z.object({
  slug: z.string().trim().min(1, 'Which campaign?'),
  amount,
  note: z.string().trim().max(400).default(''),
});

/**
 * Recording a collection received from a campaign.
 *
 * A collection is money arriving, and nothing more. It is deliberately not
 * split to investors here: the waterfall decides what is principal, what is
 * earnings and what is fees, and that is a separate, reviewable act on the
 * distributions screen. So this writes one campaign-level entry and leaves
 * `distributedAt` null, which is what makes the money available to a run — and
 * what stops the same collection being distributed twice.
 *
 * No payment provider is connected, so this records what an administrator
 * confirmed arrived, not what a provider reported.
 */
export const POST = route(async (req: Request) => {
  const admin = await requireApiUser('admin');
  const body = await parseBody(req, collectionSchema);

  const campaign = await Campaign.findOne({ slug: body.slug }).select('_id slug name');
  if (!campaign) throw notFound('No campaign at that address.');

  const summary = await getRepayments();
  const row = summary.rows.find((r) => r.slug === campaign.slug);
  if (!row) {
    throw conflict(
      'That campaign has no approved funding, so there is nothing for a collection to repay.',
    );
  }

  const entry = await CampaignEntry.create({
    ref: await nextRef('COL'),
    campaign: campaign._id,
    campaignName: campaign.name,
    party: 'Creator',
    kind: 'Collection',
    amount: body.amount,
    at: new Date(),
    note: body.note,
  });

  await recordAction({
    actor: admin.email,
    actorUser: admin.id,
    action: `Recorded collection of ${money(body.amount)} · ${campaign.name}`,
    kind: 'repayment.collect',
    subject: campaign.slug,
    after: { ref: entry.ref, amount: body.amount, note: body.note },
  });

  return ok({
    ref: entry.ref,
    amount: body.amount,
    /* Stated plainly: recording is not distributing. */
    distributed: false,
    awaitingDistribution: row.distributable + body.amount,
  });
});
