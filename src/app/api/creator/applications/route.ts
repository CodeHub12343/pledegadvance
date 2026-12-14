import { z } from 'zod';
import { badRequest, conflict, ok, parseBody, route } from '@/server/api';
import { Campaign, FundingApplication, Notification } from '@/server/models';
import { nextRef } from '@/server/refs';
import { requireApiUser } from '@/server/session';
import { listApplications } from '@/server/funding';
import { notify } from '@/server/notify';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

const amount = z
  .union([z.string(), z.number()])
  .transform((v) => (typeof v === 'number' ? v : Number(v.replace(/[^0-9.]/g, '')) || 0))
  .pipe(z.number().positive('Enter the amount of capital you are asking for.'));

const schema = z.object({
  campaign: z.string().trim().min(1, 'Choose a campaign.'),
  amountRequested: amount,
  structure: z.string().trim().max(200).optional(),
  useOfFunds: z.string().trim().max(4000).optional(),
});

export const GET = route(async () => {
  const user = await requireApiUser('creator');
  return ok(await listApplications(user.id));
});

export const POST = route(async (req: Request) => {
  const user = await requireApiUser('creator');
  const body = await parseBody(req, schema);

  const campaign = await Campaign.findOne({ slug: body.campaign, owner: user.id }).lean();
  if (!campaign) throw badRequest('You have no campaign with that address.', { campaign: 'Unknown campaign.' });
  if (campaign.draft) {
    throw conflict('Submit the campaign for review before applying for capital against it.');
  }

  const open = await FundingApplication.findOne({
    campaign: campaign._id,
    status: { $in: ['Submitted', 'In review', 'Approved'] },
  })
    .select('ref status')
    .lean();
  if (open) {
    throw conflict(`${open.ref} is already open for this campaign (${open.status.toLowerCase()}).`);
  }

  const application = await FundingApplication.create({
    ref: await nextRef('FAP'),
    campaign: campaign._id,
    creator: user.id,
    amountRequested: body.amountRequested,
    // Nothing is approved on submission. An administrator decides the amount.
    amountApproved: null,
    status: 'Submitted',
    structure: body.structure ?? '',
    useOfFunds: body.useOfFunds ?? '',
    submittedAt: new Date(),
    thread: [
      {
        who: user.name,
        admin: false,
        text: `Application filed for ${campaign.name}.`,
        at: new Date(),
      },
    ],
  });

  await notify({
    user: user.id,
    kind: 'Funding',
    tone: 'royal',
    title: `${application.ref} submitted`,
    body: 'Administrative review usually takes five business days.',
    href: '/creator/applications',
  });

  return ok({ ref: application.ref, status: application.status }, { status: 201 });
});
