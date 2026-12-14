import { ok, route } from '@/server/api';
import { requireApiUser } from '@/server/session';
import { getAdminLedger } from '@/server/admin-capital';

export const dynamic = 'force-dynamic';

/*
 * Read-only by design. Every entry in both ledgers is written by the act that
 * caused it — a release, a collection, a run — so there is nothing to post
 * here. A correction is a reversing entry made through the screen that owns
 * the movement, never an edit to what was written.
 */
export const GET = route(async () => {
  await requireApiUser('admin');
  return ok(await getAdminLedger());
});
