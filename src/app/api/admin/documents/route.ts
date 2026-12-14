import { z } from 'zod';
import { badRequest, conflict, notFound, ok, parseBody, route } from '@/server/api';
import { requireApiUser } from '@/server/session';
import { recordAction } from '@/server/audit';
import { listAllDocuments } from '@/server/admin-capital';
import { DocumentFile, Notification } from '@/server/models';
import { notify } from '@/server/notify';

export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  await requireApiUser('admin');
  return ok(await listAllDocuments());
});

const decisionSchema = z.object({
  id: z.string().trim().min(1),
  action: z.enum(['release', 'withhold', 'reject']),
  reason: z.string().trim().max(400).default(''),
});

/**
 * Releasing a document, withholding it again, or rejecting a version.
 *
 * 'Released' is the only state an investor can see, so this is the act that
 * makes a creator's file readable by other people. It is reversible —
 * withholding takes it back to review — because a document released in error
 * should stop being readable immediately, not wait for a correcting version.
 *
 * A rejection tells the creator why, so it needs a reason. A release does not:
 * the document speaks for itself.
 */
export const PATCH = route(async (req: Request) => {
  const admin = await requireApiUser('admin');
  const body = await parseBody(req, decisionSchema);

  const doc = await DocumentFile.findById(body.id).catch(() => null);
  if (!doc) throw notFound('No document with that id.');

  if (body.action === 'reject' && !body.reason) {
    throw badRequest('Say what is wrong with it.', {
      reason: 'The creator is shown this. Record it.',
    });
  }

  const next =
    body.action === 'release' ? 'Released' : body.action === 'withhold' ? 'In review' : 'Rejected';

  if (doc.status === next) throw conflict(`${doc.ref} is already ${next.toLowerCase()}.`);
  if (body.action === 'release' && !doc.storedName) {
    throw conflict('That record has no file attached, so there is nothing to release.');
  }

  const before = { status: doc.status, releasedAt: doc.releasedAt };
  doc.status = next;
  doc.releasedAt = body.action === 'release' ? new Date() : null;
  doc.releasedBy = body.action === 'release' ? (admin.id as never) : null;
  if (body.reason) doc.reviewNote = body.reason;
  await doc.save();

  await recordAction({
    actor: admin.email,
    actorUser: admin.id,
    action: `${next} document · ${doc.name} v${doc.version}`,
    // The verb says what happened: a withheld document is not a released one.
    kind: `document.${body.action}`,
    subject: doc.ref,
    before,
    after: { status: next, reason: body.reason },
  });

  await notify({
    user: doc.owner,
    kind: 'Document',
    tone: body.action === 'release' ? 'success' : body.action === 'reject' ? 'danger' : 'warning',
    title:
      body.action === 'release'
        ? `${doc.name} released to investors`
        : body.action === 'withhold'
          ? `${doc.name} withheld pending review`
          : `${doc.name} needs changes`,
    body: body.reason || `Version ${doc.version} is now ${next.toLowerCase()}.`,
    href: '/creator/documents',
  });

  return ok({ ref: doc.ref, status: next });
});
