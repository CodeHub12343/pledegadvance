import { z } from 'zod';
import { badRequest, conflict, notFound, ok, parseBody, route } from '@/server/api';
import { requireApiUser } from '@/server/session';
import { recordAction } from '@/server/audit';
import { getReviewQueue } from '@/server/admin';
import { Campaign, FundingApplication, Message, Notification } from '@/server/models';
import { nextRef } from '@/server/refs';
import { notify } from '@/server/notify';
import { money } from '@/lib/format';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  await requireApiUser('admin');
  return ok(await getReviewQueue());
});

const amount = z
  .union([z.string(), z.number()])
  .transform((v) => (typeof v === 'number' ? v : Number(v.replace(/[^0-9.]/g, '')) || 0))
  .pipe(z.number().min(0));

const decisionSchema = z.object({
  slug: z.string().trim().min(1, 'Which campaign?'),
  decision: z.enum(['start', 'approve', 'request', 'decline']),
  approvedAmount: amount.optional(),
  tranches: z.coerce.number().int().min(1).max(3).optional(),
  notes: z.string().trim().max(4000).default(''),
  message: z.string().trim().max(2000).default(''),
});

const NEXT_STATE = {
  start: 'In review',
  approve: 'Approved',
  request: 'Information requested',
  decline: 'Declined',
} as const;

/** Records a review decision on one campaign. */
export const POST = route(async (req: Request) => {
  const admin = await requireApiUser('admin');
  const body = await parseBody(req, decisionSchema);

  const campaign = await Campaign.findOne({ slug: body.slug, draft: { $ne: true } });
  if (!campaign) throw notFound('No campaign at that address.');
  if (campaign.reviewState === 'Not submitted') {
    throw conflict('That campaign has not been submitted for review.');
  }

  const state = NEXT_STATE[body.decision];
  if (campaign.reviewState === state) {
    throw conflict(`That campaign is already ${state.toLowerCase()}.`);
  }

  /*
   * Two things make a campaign unapprovable whatever figure is typed, and both
   * are checked before the figure so the message names the real obstacle.
   *
   * A campaign that has stated no capital has nothing to approve: granting an
   * amount nobody asked for is not a decision to make here, so the figure is
   * asked for with 'Request information' and the approval follows. And an
   * approval grants capital to a creator, so there has to be one — refused
   * here, before anything is written, rather than discovered halfway through.
   */
  if (body.decision === 'approve' && !campaign.capitalRequested) {
    throw conflict(
      'That campaign has not stated the capital it needs. Ask for the figure before approving.',
    );
  }
  if (body.decision === 'approve' && !campaign.owner) {
    throw conflict(
      'That campaign has no creator account attached, so there is nobody to approve it to.',
    );
  }

  /*
   * An approval needs a figure, and the figure may be below what was asked
   * for: the agreed amount governs, not the request. Approving at zero, or
   * above the request, is refused — the first is a decline by another name,
   * and the second commits the platform to more than the creator asked for.
   */
  let approved: number | null = null;
  if (body.decision === 'approve') {
    approved = body.approvedAmount ?? 0;
    if (approved <= 0) {
      throw badRequest('An approval needs a figure.', {
        approvedAmount: 'Enter the amount approved, or decline instead.',
      });
    }
    if (approved > (campaign.capitalRequested ?? 0)) {
      throw badRequest('That is above the amount requested.', {
        approvedAmount: `${money(campaign.capitalRequested ?? 0)} was requested. Approve at or below it.`,
      });
    }
  }

  /*
   * Declining or asking for more should say why. A state change with no
   * reason recorded is the kind of decision nobody can review later.
   */
  if ((body.decision === 'decline' || body.decision === 'request') && !body.notes && !body.message) {
    throw badRequest('Say what is missing.', {
      notes: 'Record a reason, internally or to the creator.',
    });
  }

  const before = { reviewState: campaign.reviewState, reviewNotes: campaign.reviewNotes };

  /*
   * The funding application is written before the campaign's review state.
   *
   * These are two documents, and there is no transaction across them here, so
   * the order decides what a failure leaves behind. Written this way, a
   * failure leaves the campaign untouched and the decision simply not made.
   * The other order leaves a campaign marked Approved with no agreed figure
   * anywhere — which is what happened the first time this ran, and is far
   * worse than an approval that has to be repeated.
   */
  let application: string | null = null;
  if (body.decision === 'approve' && approved !== null) {
    const count = body.tranches ?? 3;
    const each = Math.floor(approved / count);
    const tranches = Array.from({ length: count }, (_, i) => ({
      no: i + 1,
      label: count === 1 ? 'Single release' : `Tranche ${i + 1}`,
      // The remainder goes to the last tranche, so the parts sum to the whole.
      amount: i === count - 1 ? approved - each * (count - 1) : each,
      condition: i === 0 ? 'On approval' : 'On the previous milestone being met',
      state: 'Scheduled',
    }));

    const existing = await FundingApplication.findOne({ campaign: campaign._id });
    if (existing) {
      existing.amountApproved = approved;
      existing.status = 'Approved';
      existing.tranches = tranches as never;
      await existing.save();
      application = existing.ref;
    } else {
      const created = await FundingApplication.create({
        ref: await nextRef('FAP'),
        campaign: campaign._id,
        creator: campaign.owner,
        amountRequested: campaign.capitalRequested ?? 0,
        amountApproved: approved,
        status: 'Approved',
        tranches,
      });
      application = created.ref;
    }
  }

  campaign.reviewState = state;
  if (body.notes) campaign.reviewNotes = body.notes;
  campaign.reviewedAt = new Date();
  campaign.reviewedBy = admin.id as never;
  // The public lifecycle is a separate axis and only an approval moves it.
  if (body.decision === 'approve') campaign.status = 'Syndication open';
  await campaign.save();

  await recordAction({
    actor: admin.email,
    actorUser: admin.id,
    kind: `campaign.${body.decision}`,
    action:
      body.decision === 'approve'
        ? `Approved at ${money(approved ?? 0)} of ${money(campaign.capitalRequested ?? 0)} · ${campaign.name}`
        : `${state} · ${campaign.name}`,
    subject: campaign.slug,
    before,
    after: { reviewState: state, approvedAmount: approved },
  });

  /*
   * The creator is told, and the internal notes are not sent: they are for
   * administrators, and a reviewer must be able to write candidly.
   *
   * This happens after the decision is recorded, and is not allowed to undo
   * it. A decision that stands with the creator not yet told is recoverable —
   * the screens show the new state either way. A request that fails here
   * after writing the approval would invite the administrator to make the
   * same decision twice.
   */
  let creatorTold = false;
  try {
    if (campaign.owner) {
      await notify({
        user: campaign.owner,
        kind: 'Review',
        tone:
          body.decision === 'approve' ? 'success' : body.decision === 'decline' ? 'danger' : 'warning',
        title:
          body.decision === 'approve'
            ? `Application approved at ${money(approved ?? 0)}`
            : `Campaign review · ${state}`,
        body:
          body.message ||
          (body.decision === 'approve'
            ? `Of ${money(campaign.capitalRequested ?? 0)} requested, staged across ${body.tranches ?? 3} tranche${(body.tranches ?? 3) === 1 ? '' : 's'}.`
            : `${campaign.name} is now ${state.toLowerCase()}.`),
        href: '/creator/applications',
      });

      if (body.message) {
        await Message.create({
          to: campaign.owner,
          from: admin.id,
          fromLabel: admin.name || 'Platform administration',
          subject: 'Platform administration',
          thread: `review:${campaign.slug}`,
          text: body.message,
        });
      }
      creatorTold = true;
    }
  } catch (error) {
    console.error('[review] decision recorded but the creator was not told', error);
  }

  return ok({ slug: campaign.slug, state, approved, application, creatorTold });
});
