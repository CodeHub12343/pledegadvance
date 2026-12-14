import { z } from 'zod';
import { conflict, notFound, ok, parseBody, route } from '@/server/api';
import { requireApiUser } from '@/server/session';
import { recordAction } from '@/server/audit';
import { listBlueprintRequests } from '@/server/admin';
import { BLUEPRINT_STATES, BlueprintRequest, Notification } from '@/server/models';
import { notify } from '@/server/notify';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  await requireApiUser('admin');
  return ok(await listBlueprintRequests());
});

const patchSchema = z.object({
  id: z.string().trim().min(1, 'Which request?'),
  status: z.enum(['Awaiting payment', 'Paid', 'In production', 'Delivered', 'Cancelled']),
});

/**
 * Moving a request along.
 *
 * Marking one Paid records that an administrator confirmed a payment taken
 * elsewhere. The platform has no payment integration, so this is a record of
 * someone's confirmation, not a provider's report — and no card or account
 * number is ever held here.
 */
export const PATCH = route(async (req: Request) => {
  const admin = await requireApiUser('admin');
  const body = await parseBody(req, patchSchema);

  const request = await BlueprintRequest.findById(body.id);
  if (!request) throw notFound('No request with that id.');
  if (request.status === body.status) {
    throw conflict(`${request.ref} is already ${body.status.toLowerCase()}.`);
  }
  if (request.status === 'Delivered' && body.status !== 'Cancelled') {
    throw conflict(`${request.ref} has been delivered. A delivered request is not reopened.`);
  }

  const before = { status: request.status };
  request.status = body.status as (typeof BLUEPRINT_STATES)[number];
  await request.save();

  await recordAction({
    actor: admin.email,
    actorUser: admin.id,
    kind: 'blueprint.update',
    action: `${body.status} · ${request.campaignName || 'Shark Ready'} · ${request.ref}`,
    subject: request.ref,
    before,
    after: { status: body.status },
  });

  await notify({
    user: request.creator,
    kind: 'Document',
    tone: body.status === 'Delivered' ? 'success' : body.status === 'Cancelled' ? 'danger' : 'royal',
    title: `Shark Ready blueprint · ${body.status}`,
    body: `${request.ref}${request.campaignName ? ` · ${request.campaignName}` : ''}.`,
    href: '/creator/shark-ready',
  });

  return ok({ ref: request.ref, status: body.status });
});
