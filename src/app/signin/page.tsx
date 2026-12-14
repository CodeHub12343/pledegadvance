import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SignInView } from '@/views/AuthView';
import { getMarketplaceStats } from '@/server/campaigns';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to the PledgeAdvance creator, investor or partner area.',
};

export const revalidate = 60;

export default async function SignInPage() {
  const stats = await getMarketplaceStats();
  /*
   * The view reads callbackUrl and denied from the query string. Without a
   * boundary that would opt the whole route out of static rendering.
   */
  return (
    <Suspense fallback={null}>
      <SignInView stats={stats} />
    </Suspense>
  );
}
