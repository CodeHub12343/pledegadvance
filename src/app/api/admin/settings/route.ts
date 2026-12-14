import { z } from 'zod';
import { badRequest, notFound, ok, parseBody, route } from '@/server/api';
import { requireApiUser } from '@/server/session';
import { recordAction } from '@/server/audit';
import { getSettings } from '@/server/admin-platform';
import { PlatformSetting } from '@/server/models';

export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  await requireApiUser('admin');
  return ok(await getSettings());
});

const saveSchema = z.object({
  values: z.record(z.string().trim().max(200)),
  /* Approving a term is a separate, deliberate act from editing its value. */
  approve: z.array(z.string()).default([]),
});

/**
 * Saving the platform's configurable terms.
 *
 * These are defaults for new agreements, not the terms of existing ones. A
 * signed agreement prevails over anything recorded here, so changing a value
 * deliberately does not touch a campaign that has already been approved —
 * rewriting live terms from a settings screen is exactly the surprise this
 * application should never produce.
 *
 * `approved` stays false until an administrator says otherwise, and the screen
 * carries that caveat on each unapproved term. Editing a value does not
 * approve it; approving is passed separately.
 */
export const PATCH = route(async (req: Request) => {
  const admin = await requireApiUser('admin');
  const body = await parseBody(req, saveSchema);

  const keys = Object.keys(body.values);
  if (!keys.length && !body.approve.length) throw badRequest('Nothing to change.');

  const rows = await PlatformSetting.find({ key: { $in: [...keys, ...body.approve] } });
  const unknown = [...keys, ...body.approve].filter(
    (k) => !rows.some((r) => r.key === k),
  );
  if (unknown.length) throw notFound(`No platform term named ${unknown[0]}.`);

  const changed: string[] = [];
  for (const row of rows) {
    const before = { value: row.value, approved: row.approved };
    const next = body.values[row.key];
    if (next !== undefined && next !== row.value) {
      if (!next) {
        throw badRequest('A term cannot be blank.', {
          [row.key]: `${row.label} needs a value, or leave it as it was.`,
        });
      }
      row.value = next;
    }
    if (body.approve.includes(row.key)) row.approved = true;

    if (row.isModified()) {
      await row.save();
      changed.push(row.key);
      await recordAction({
        actor: admin.email,
        actorUser: admin.id,
        action: `Changed ${row.label} · Platform settings`,
        kind: 'setting.update',
        subject: row.key,
        before,
        after: { value: row.value, approved: row.approved },
      });
    }
  }

  if (!changed.length) throw badRequest('Nothing to change.');

  const after = await getSettings();
  return ok({
    changed,
    pendingApproval: after.pendingApproval,
    /*
     * Said plainly in the response, because the screen must not imply that
     * saving a default altered an agreement anyone has signed.
     */
    existingAgreementsUnchanged: true,
  });
});
