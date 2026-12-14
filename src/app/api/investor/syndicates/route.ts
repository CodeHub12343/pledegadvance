import { ok, route } from '@/server/api';
import { listSyndicates } from '@/server/investor';
import { requireApiUser } from '@/server/session';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  const user = await requireApiUser('investor');
  return ok(await listSyndicates(user.id));
});
