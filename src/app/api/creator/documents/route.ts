import { z } from 'zod';
import { HttpError, ok, route } from '@/server/api';
import { Campaign, DocumentFile, Notification } from '@/server/models';
import { nextRef } from '@/server/refs';
import { requireApiUser } from '@/server/session';
import { fileSize, storeUpload } from '@/server/storage';
import { notify } from '@/server/notify';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

const meta = z.object({
  name: z.string().trim().min(1, 'Give the document a name.').max(200),
  kind: z.enum(['Blueprint', 'Plan', 'Financial', 'Agreement', 'Supporting']),
  note: z.string().trim().max(2000).optional(),
  campaign: z.string().trim().optional(),
});

export const GET = route(async () => {
  const user = await requireApiUser('creator');
  const docs = await DocumentFile.find({ owner: user.id }).sort({ updatedAt: -1 }).lean();
  return ok(
    docs.map((d) => ({
      id: String(d._id),
      ref: d.ref,
      name: d.name,
      kind: d.kind,
      version: `v${d.version}`,
      status: d.status,
      size: fileSize(d.size),
      updated: new Date(d.updatedAt).toISOString(),
      note: d.note,
      reviewNote: d.reviewNote,
      downloads: d.downloads,
    })),
  );
});

/**
 * Uploads a version. Multipart rather than JSON: the file is the point, and
 * base64 in a JSON body would inflate a 25 MB upload by a third.
 */
export const POST = route(async (req: Request) => {
  const user = await requireApiUser('creator');

  const form = await req.formData().catch(() => {
    throw new HttpError(400, 'bad_request', 'Expected a file upload.');
  });

  const parsed = meta.safeParse({
    name: form.get('name') ?? '',
    kind: form.get('kind') ?? 'Supporting',
    note: form.get('note') ?? '',
    campaign: form.get('campaign') ?? '',
  });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[issue.path.join('.')] = issue.message;
    throw new HttpError(400, 'invalid', 'Some fields need attention.', fields);
  }

  const stored = await storeUpload(form.get('file') as File);

  let campaignId = null;
  if (parsed.data.campaign) {
    const campaign = await Campaign.findOne({ slug: parsed.data.campaign, owner: user.id })
      .select('_id')
      .lean();
    campaignId = campaign?._id ?? null;
  }

  // A new upload is a new version; the previous one stays readable.
  const latest = await DocumentFile.findOne({ owner: user.id, name: parsed.data.name })
    .sort({ version: -1 })
    .select('version')
    .lean();

  const doc = await DocumentFile.create({
    ref: await nextRef('DOC'),
    name: parsed.data.name,
    kind: parsed.data.kind,
    version: (latest?.version ?? 0) + 1,
    // Uploading does not release anything: an administrator decides that.
    status: 'In review',
    owner: user.id,
    campaign: campaignId,
    note: parsed.data.note ?? '',
    uploadedBy: user.id,
    ...stored,
  });

  await notify({
    user: user.id,
    kind: 'Document',
    tone: 'royal',
    title: `${doc.name} v${doc.version} submitted for review`,
    body: 'The investor-facing copy changes only after an administrator approves it.',
    href: '/creator/documents',
  });

  return ok(
    {
      id: String(doc._id),
      ref: doc.ref,
      name: doc.name,
      kind: doc.kind,
      version: `v${doc.version}`,
      status: doc.status,
      size: fileSize(doc.size),
    },
    { status: 201 },
  );
});
