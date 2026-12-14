import { z } from 'zod';
import { conflict, ok, parseBody, route } from '@/server/api';
import { BlueprintRequest, Campaign, Notification } from '@/server/models';
import { nextRef } from '@/server/refs';
import { requireApiUser } from '@/server/session';
import { notify } from '@/server/notify';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

const schema = z.object({
  campaign: z.string().trim().optional(),
  contactName: z.string().trim().min(2, 'Who should Rabbit Capital ask for?').max(120),
  email: z.string().trim().toLowerCase().email('Enter an email address they can reach you on.'),
  phone: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(4000).optional(),
  priceQuoted: z.string().trim().max(40).optional(),
});

export const GET = route(async () => {
  const user = await requireApiUser('creator');
  const requests = await BlueprintRequest.find({ creator: user.id })
    .sort({ createdAt: -1 })
    .lean();
  return ok(
    requests.map((r) => ({
      ref: r.ref,
      campaignName: r.campaignName,
      status: r.status,
      contactName: r.contactName,
      email: r.email,
      requestedAt: new Date(r.createdAt).toISOString(),
      paymentConfirmed: Boolean(r.paymentConfirmedAt),
    })),
  );
});

export const POST = route(async (req: Request) => {
  const user = await requireApiUser('creator');
  const body = await parseBody(req, schema);

  const open = await BlueprintRequest.findOne({
    creator: user.id,
    status: { $in: ['Requested', 'Awaiting payment', 'Paid', 'In production'] },
  })
    .select('ref status')
    .lean();
  if (open) {
    throw conflict(`${open.ref} is already open (${open.status.toLowerCase()}).`);
  }

  const campaign = body.campaign
    ? await Campaign.findOne({ slug: body.campaign, owner: user.id }).select('_id name').lean()
    : null;

  const request = await BlueprintRequest.create({
    ref: await nextRef('SRB'),
    creator: user.id,
    campaign: campaign?._id ?? null,
    campaignName: campaign?.name ?? '',
    contactName: body.contactName,
    email: body.email,
    phone: body.phone ?? '',
    notes: body.notes ?? '',
    priceQuoted: body.priceQuoted ?? '',
    /*
     * Payment is taken by Rabbit Capital, not here, so the request waits on
     * payment rather than claiming to have collected it.
     */
    status: 'Awaiting payment',
  });

  await notify({
    user: user.id,
    kind: 'Document',
    tone: 'royal',
    title: `Blueprint request ${request.ref} recorded`,
    body: 'Rabbit Capital contacts you directly once payment clears.',
    href: '/creator/shark-ready',
  });

  return ok({ ref: request.ref, status: request.status }, { status: 201 });
});
