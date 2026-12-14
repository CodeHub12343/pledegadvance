import { z } from 'zod';
import { conflict, forbidden, notFound, ok, parseBody, route } from '@/server/api';
import { recordAction } from '@/server/audit';
import { Campaign } from '@/server/models';
import { getCreatorCampaign } from '@/server/creator';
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

const schema = z
  .object({
    name: z.string().trim().min(1).optional(),
    blurb: z.string().trim().max(2000).optional(),
    story: z.string().trim().max(20000).optional(),
    kickstarterUrl: z.string().trim().url().or(z.literal('')).optional(),
    goal: amount.optional(),
    pledged: amount.optional(),
    backers: amount.optional(),
    averagePledge: amount.optional(),
    capitalRequested: amount.optional(),
    capitalUse: z.string().trim().max(4000).optional(),
    rewards: z.string().trim().max(4000).optional(),
    productSummary: z.string().trim().max(4000).optional(),
    releasePreference: z.string().trim().optional(),
    /** Send true once to file a draft for review. */
    submit: z.boolean().optional(),
  })
  .strict();

export const GET = route(async (_req: Request, ctx: { params: { slug: string } }) => {
  const user = await requireApiUser('creator');
  const campaign = await getCreatorCampaign(user.id, ctx.params.slug);
  if (!campaign) throw notFound('You have no campaign with that address.');
  return ok(campaign);
});

export const PATCH = route(async (req: Request, ctx: { params: { slug: string } }) => {
  const user = await requireApiUser('creator');
  const body = await parseBody(req, schema);

  const campaign = await Campaign.findOne({ slug: ctx.params.slug }).lean();
  if (!campaign) throw notFound('You have no campaign with that address.');
  if (String(campaign.owner ?? '') !== user.id) throw forbidden('That campaign is not yours.');

  /*
   * Once a campaign is past review its figures are the basis of commitments
   * investors have already made, so the creator stops editing them here and
   * asks an administrator instead.
   */
  const locked = !campaign.draft && campaign.status !== 'In review';
  if (locked) {
    throw conflict(
      'This campaign is past review. Ask an administrator to change its figures.',
    );
  }

  const { submit, ...fields } = body;
  const update: Record<string, unknown> = { ...fields };
  if (submit) {
    update.draft = false;
    update.submittedAt = new Date();
    update.status = 'In review';
  }

  await Campaign.updateOne({ _id: campaign._id }, { $set: update });

  /*
   * Submitting is recorded; editing a draft is not.
   *
   * A draft is private and changes constantly, and the campaign row is its own
   * evidence of what it now says. Submitting is different: it hands the
   * campaign to administrators, and nothing on the record says when the
   * creator did that — `reviewedAt` and `reviewedBy` belong to the review, not
   * the submission.
   */
  if (submit) {
    await recordAction({
      actor: user.email,
      actorUser: user.id,
      action: `Submitted for review · ${campaign.name}`,
      kind: 'campaign.submit',
      subject: campaign.slug,
      before: { status: campaign.status, draft: campaign.draft },
      after: { status: 'In review', draft: false },
    });
  } else if (campaign.status === 'In review') {
    /*
     * An edit made while the campaign is under review is recorded; an edit to
     * a private draft is not.
     *
     * Editing during review is allowed on purpose — it is how a creator
     * answers a request for more information. But it changes what a reviewer
     * is looking at after they started looking, and without an entry the
     * reviewer has no way to know the campaign moved under them. The fields
     * are named rather than copied: the record itself holds the new values,
     * and the question here is what changed and when.
     */
    await recordAction({
      actor: user.email,
      actorUser: user.id,
      action: `Edited while under review · ${campaign.name}`,
      kind: 'campaign.edit',
      subject: campaign.slug,
      after: { fields: Object.keys(fields) },
    });
  }
  const fresh = await getCreatorCampaign(user.id, ctx.params.slug);
  return ok(fresh);
});
