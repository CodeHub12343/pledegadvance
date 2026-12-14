import type { Metadata } from 'next';
import { SyndicationView } from '@/views/investor/SyndicationView';
import { listParticipants, listSyndicates, type Participant } from '@/server/investor';
import { requirePageUser } from '@/server/session';

export const metadata: Metadata = { title: 'Investment syndication' };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requirePageUser('investor', '/investor/syndication');

  // Only the syndicates this investor is actually in.
  const mine = (await listSyndicates(user.id)).filter((s) => s.mine > 0);

  const participants: Record<string, Participant[]> = {};
  for (const s of mine) {
    const rows = await listParticipants(s.slug, user.id);
    if (rows) participants[s.slug] = rows;
  }

  return <SyndicationView mine={mine} participants={participants} />;
}
