import { z } from 'zod';
import { badRequest, conflict, forbidden, ok, parseBody, route } from '@/server/api';
import { Campaign, Commitment, InterestIndication, Notification, User } from '@/server/models';
import { nextRef } from '@/server/refs';
import { requireApiUser } from '@/server/session';
import { notify } from '@/server/notify';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

/** The dialog's minimum, stated on the field as "Minimum $5,000". */
const MINIMUM = 5000;

const amount = z
  .union([z.string(), z.number()])
  .transform((v) => (typeof v === 'number' ? v : Number(v.replace(/[^0-9.]/g, '')) || 0))
  .pipe(z.number().min(MINIMUM, `Indicate at least $${MINIMUM.toLocaleString('en-US')}.`));

const schema = z.object({
  campaign: z.string().trim().min(1, 'Choose a campaign.'),
  amount,
  availability: z.enum(['immediate', '7', '14']).default('7'),
  acknowledged: z.literal(true, {
    errorMap: () => ({ message: 'Acknowledge the risk statement to continue.' }),
  }),
});

export const GET = route(async () => {
  const user = await requireApiUser('investor');
  const rows = await InterestIndication.find({ investor: user.id })
    .sort({ createdAt: -1 })
    .lean();

  const campaigns = await Campaign.find({ _id: { $in: rows.map((r) => r.campaign) } })
    .select('slug name')
    .lean();
  const byId = new Map(campaigns.map((c) => [String(c._id), c]));

  return ok(
    rows.map((r) => ({
      ref: r.ref,
      campaign: byId.get(String(r.campaign))?.slug ?? '',
      campaignName: byId.get(String(r.campaign))?.name ?? 'Campaign',
      amount: r.amount,
      availability: r.availability,
      status: r.status,
      at: new Date(r.createdAt).toISOString(),
    })),
  );
});

/**
 * Records an indication of interest.
 *
 * This is not a commitment and does not move money: it tells an administrator
 * what this investor is willing to consider, so a syndicate can be allocated.
 */
export const POST = route(async (req: Request) => {
  const user = await requireApiUser('investor');
  const body = await parseBody(req, schema);

  /*
   * Verification is what entitles someone to participate, so it is checked
   * here rather than only hidden in the interface.
   */
  const account = await User.findById(user.id).select('verification').lean();
  if (account?.verification !== 'verified') {
    throw forbidden('Your account is not verified for investment yet.');
  }

  const campaign = await Campaign.findOne({ slug: body.campaign, draft: { $ne: true } }).lean();
  if (!campaign) throw badRequest('No campaign at that address.', { campaign: 'Unknown campaign.' });
  if (!campaign.capitalRequested) {
    throw conflict('That campaign is not seeking capital.');
  }
  if (campaign.status === 'In review') {
    throw conflict('That campaign is still in administrative review.');
  }

  const existing = await InterestIndication.findOne({
    investor: user.id,
    campaign: campaign._id,
    status: { $in: ['Recorded', 'Under review'] },
  })
    .select('ref amount')
    .lean();
  if (existing) {
    throw conflict(
      `${existing.ref} already records your interest in this syndicate. Ask an administrator to change it.`,
    );
  }

  const already = await Commitment.findOne({ investor: user.id, campaign: campaign._id })
    .select('ref')
    .lean();
  if (already) {
    throw conflict(`You already hold a position in this syndicate (${already.ref}).`);
  }

  const interest = await InterestIndication.create({
    ref: await nextRef('IOI'),
    investor: user.id,
    campaign: campaign._id,
    amount: body.amount,
    availability: body.availability,
    acknowledged: body.acknowledged,
    acknowledgedAt: new Date(),
    status: 'Recorded',
  });

  await notify({
    user: user.id,
    kind: 'Investor',
    tone: 'royal',
    title: `Interest recorded in ${campaign.name}`,
    body: `${interest.ref}. Not a binding commitment — an administrator confirms allocation and a signed agreement follows.`,
    href: `/investor/opportunities/${campaign.slug}`,
  });

  return ok(
    { ref: interest.ref, amount: interest.amount, status: interest.status },
    { status: 201 },
  );
});
