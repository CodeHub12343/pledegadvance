import { forbidden, notFound, route } from '@/server/api';
import { recordAction } from '@/server/audit';
import { DocumentFile, Notification, User } from '@/server/models';
import { requireApiUser } from '@/server/session';
import { readStored } from '@/server/storage';
import { notify } from '@/server/notify';

export const dynamic = 'force-dynamic';

/**
 * Serves an uploaded file to someone entitled to it.
 *
 * The owner and an administrator may read any version. An investor may read
 * one only once it is Released — which is the whole reason these files are
 * not under `public/`.
 */
export const GET = route(async (_req: Request, ctx: { params: { id: string } }) => {
  const user = await requireApiUser();

  const doc = await DocumentFile.findById(ctx.params.id).lean().catch(() => null);
  if (!doc) throw notFound('No document with that reference.');

  const isOwner = String(doc.owner) === user.id;
  const isAdmin = user.role === 'admin';
  const released = doc.status === 'Released';

  if (!isOwner && !isAdmin && !released) {
    throw forbidden('That document has not been released.');
  }

  if (!isOwner && !isAdmin) {
    await DocumentFile.updateOne({ _id: doc._id }, { $inc: { downloads: 1 } });
  }

  const body = await readStored(doc.storedName);

  /*
   * Reading somebody else's confidential document is recorded.
   *
   * An owner opening their own file is not worth an entry, but an investor
   * reading a released financial summary, or an administrator opening a
   * creator's, is exactly what an access log answers for. Written after the
   * bytes are in hand, so a failed read is not logged as an access.
   */
  if (!isOwner) {
    await recordAction({
      actor: user.email,
      actorUser: user.id,
      action: `Read document · ${doc.name}`,
      kind: 'document.download',
      subject: doc.ref,
      after: { as: user.role, status: doc.status },
    });

    /*
     * The owner asked to be told. The preference is theirs, so it is read
     * here rather than assumed, and the reader is described by role rather
     * than named: who else is in a syndicate is not the document owner's to
     * know, and the investor screens pseudonymise participants for the same
     * reason.
     */
    const owner = await User.findById(doc.owner).select('alertOnDocumentDownload').lean();
    if (owner?.alertOnDocumentDownload) {
      await notify({
        user: doc.owner,
        kind: 'Document',
        title: `${doc.name} was opened`,
        body:
          user.role === 'admin'
            ? 'An administrator read this document.'
            : 'An investor read this document.',
        href: '/creator/documents',
      });
    }
  }

  return new Response(new Uint8Array(body), {
    headers: {
      'Content-Type': doc.mimeType,
      'Content-Length': String(doc.size),
      // `attachment` so a PDF cannot run script in the app's own origin.
      'Content-Disposition': `attachment; filename="${doc.originalName.replace(/["\\]/g, '')}"`,
      'Cache-Control': 'private, no-store',
    },
  });
});
