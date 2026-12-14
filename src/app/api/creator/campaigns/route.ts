import { z } from 'zod';
import { ok, parseBody, route } from '@/server/api';
import { Campaign } from '@/server/models';
import { listCreatorCampaigns } from '@/server/creator';
import { requireApiUser } from '@/server/session';
import { uniqueCampaignSlug } from '@/server/slug';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

/** Money arrives as '$85,000' or '85000'; both mean the same number. */
const amount = z
  .union([z.string(), z.number()])
  .transform((v) => {
    if (typeof v === 'number') return v;
    const digits = v.replace(/[^0-9.]/g, '');
    return digits ? Number(digits) : 0;
  })
  .pipe(z.number().min(0, 'Enter a number that is not negative.'));

const schema = z.object({
  /** false files it for review; true keeps it to the creator. */
  draft: z.boolean().default(false),

  name: z.string().trim().min(1, 'Give the campaign a name.'),
  category: z.enum(['Tabletop', 'Hardware', 'Design']).default('Tabletop'),
  kickstarterUrl: z.string().trim().url('Enter the campaign URL.').or(z.literal('')).default(''),
  stage: z.string().trim().default(''),
  launchDate: z.string().trim().default(''),
  closeDate: z.string().trim().default(''),
  blurb: z.string().trim().max(2000).default(''),

  goal: amount.default(0),
  pledged: amount.default(0),
  backers: amount.default(0),
  averagePledge: amount.default(0),
  rewards: z.string().trim().max(4000).default(''),
  productSummary: z.string().trim().max(4000).default(''),

  capitalRequested: amount.default(0),
  /** The intended-use breakdown, which becomes the deployment schedule. */
  spend: z
    .array(z.object({ label: z.string().trim().min(1), amount: amount }))
    .optional(),
  capitalUse: z.string().trim().max(4000).default(''),
  releasePreference: z.string().trim().default(''),
});

export const GET = route(async () => {
  const user = await requireApiUser('creator');
  return ok(await listCreatorCampaigns(user.id));
});

export const POST = route(async (req: Request) => {
  const user = await requireApiUser('creator');
  const body = await parseBody(req, schema);

  const campaign = await Campaign.create({
    slug: await uniqueCampaignSlug(body.name),
    name: body.name,
    category: body.category,
    // Submitting puts it in the review queue; a draft is not under review.
    status: 'In review',
    draft: body.draft,
    submittedAt: body.draft ? null : new Date(),
    owner: user.id,
    creator: user.name,

    blurb: body.blurb,
    kickstarterUrl: body.kickstarterUrl,
    stage: body.stage,
    launchDate: body.launchDate,
    closeDate: body.closeDate,

    goal: body.goal,
    pledged: body.pledged,
    backers: body.backers,
    averagePledge: body.averagePledge,
    rewards: body.rewards,
    productSummary: body.productSummary,

    capitalRequested: body.capitalRequested || null,
    spend: (body.spend ?? []).filter((s) => s.amount > 0),
    capitalUse: body.capitalUse,
    releasePreference: body.releasePreference,

    // Nothing is committed or deployed until an administrator decides.
    committed: 0,
    deployed: 0,
    investorCount: 0,
    photoLabel: 'Campaign photo',
    tint: '#EEE8FB',
    tintText: '#2E1065',
  });

  return ok(
    {
      slug: campaign.slug,
      name: campaign.name,
      draft: campaign.draft,
      status: campaign.status,
    },
    { status: 201 },
  );
});
