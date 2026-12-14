import { z } from 'zod';
import { forbidden, notFound, ok, parseBody, route } from '@/server/api';
import { Campaign, MarketingPlan } from '@/server/models';
import { getCurrentPlan } from '@/server/creator';
import { requireApiUser } from '@/server/session';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

const amount = z
  .union([z.string(), z.number()])
  .transform((v) => (typeof v === 'number' ? v : Number(v.replace(/[^0-9.]/g, '')) || 0))
  .pipe(z.number().min(0));

const channelSchema = z.object({
  name: z.string().trim().min(1),
  budget: amount,
  color: z.string().trim().default('#2E1065'),
});

const milestoneSchema = z.object({
  when: z.string().trim().min(1),
  target: z.string().trim().min(1),
  metric: z.string().trim().default(''),
  state: z.enum(['done', 'current', 'upcoming']).default('upcoming'),
});

const schema = z.object({
  campaign: z.string().trim().min(1, 'Choose a campaign.'),
  objective: z.string().trim().max(4000).default(''),
  audience: z.string().trim().max(500).default(''),
  geography: z.string().trim().max(500).default(''),
  promotion: z.string().trim().max(4000).default(''),
  channels: z.array(channelSchema).optional(),
  milestones: z.array(milestoneSchema).optional(),
});

export const GET = route(async (req: Request) => {
  const user = await requireApiUser('creator');
  const slug = new URL(req.url).searchParams.get('campaign') ?? undefined;
  return ok(await getCurrentPlan(user.id, slug));
});

/**
 * Saves a new version. Plans are never overwritten: a tranche is released
 * against the plan that was current when the decision was made, so editing
 * one in place would rewrite the basis of a decision already taken.
 */
export const POST = route(async (req: Request) => {
  const user = await requireApiUser('creator');
  const body = await parseBody(req, schema);

  const campaign = await Campaign.findOne({ slug: body.campaign }).lean();
  if (!campaign) throw notFound('No campaign with that address.');
  if (String(campaign.owner ?? '') !== user.id) throw forbidden('That campaign is not yours.');

  const filed = body.channels ?? [];
  const total = filed.reduce((n, c) => n + c.budget, 0);
  const channels = filed.map((c) => ({
    ...c,
    share: total ? Math.round((c.budget / total) * 100) : 0,
  }));

  const latest = await MarketingPlan.findOne({ campaign: campaign._id })
    .sort({ version: -1 })
    .select('version')
    .lean();
  const version = (latest?.version ?? 0) + 1;

  // The previous version stops being the current one, but stays readable.
  await MarketingPlan.updateMany(
    { campaign: campaign._id, status: { $in: ['Draft', 'Submitted'] } },
    { $set: { status: 'Superseded' } },
  );

  const plan = await MarketingPlan.create({
    campaign: campaign._id,
    version,
    status: 'Draft',
    objective: body.objective,
    audience: body.audience,
    geography: body.geography,
    promotion: body.promotion,
    channels,
    milestones: body.milestones ?? [],
    createdBy: user.id,
  });

  return ok({ version: plan.version, status: plan.status, total }, { status: 201 });
});
