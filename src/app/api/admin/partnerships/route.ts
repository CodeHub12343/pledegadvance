import { z } from 'zod';
import { badRequest, conflict, notFound, ok, parseBody, route } from '@/server/api';
import { requireApiUser } from '@/server/session';
import { recordAction } from '@/server/audit';
import { listPartnershipApplications } from '@/server/admin';
import { APPLICATION_STATES, PartnershipApplication } from '@/server/models';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  await requireApiUser('admin');
  return ok(await listPartnershipApplications());
});

const patchSchema = z.object({
  id: z.string().trim().min(1, 'Which application?'),
  /* 'Withdrawn' is the applicant's own doing, so an administrator cannot set it. */
  status: z.enum(['Submitted', 'In review', 'Approved', 'Declined']),
  reason: z.string().trim().max(2000).default(''),
});

export const PATCH = route(async (req: Request) => {
  const admin = await requireApiUser('admin');
  const body = await parseBody(req, patchSchema);

  const application = await PartnershipApplication.findById(body.id);
  if (!application) throw notFound('No application with that id.');
  if (application.status === 'Withdrawn') {
    throw conflict('The applicant withdrew this. It is not an administrator’s to decide.');
  }
  if (application.status === body.status) {
    throw conflict(`${application.ref} is already ${body.status.toLowerCase()}.`);
  }
  if (body.status === 'Declined' && !body.reason) {
    throw badRequest('A decline needs a reason.', { reason: 'Record why it was declined.' });
  }

  const before = { status: application.status, decisionReason: application.decisionReason };
  application.status = body.status as (typeof APPLICATION_STATES)[number];
  if (body.reason) application.decisionReason = body.reason;
  application.decidedAt = new Date();
  await application.save();

  await recordAction({
    actor: admin.email,
    actorUser: admin.id,
    kind: 'partnership.decide',
    action: `${body.status} · ${application.trackName || application.track} · ${application.ref}`,
    subject: application.ref,
    before,
    after: { status: body.status, decisionReason: application.decisionReason },
  });

  /*
   * Nothing is sent to the applicant: there is no email in this application,
   * so telling them is still a manual step. Saying so is better than a
   * screen that implies they have been notified.
   */
  return ok({ ref: application.ref, status: body.status, applicantNotified: false });
});
