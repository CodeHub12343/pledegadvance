import type { Metadata } from 'next';
import { RegisterView } from '@/views/AuthView';
import { getMarketplaceStats } from '@/server/campaigns';

export const metadata: Metadata = {
  title: 'Create an account',
  description:
    'Register as a campaign creator, an investor or a strategic partner. Identity verification is required before any application or commitment.',
};

export const revalidate = 60;

export default async function RegisterPage() {
  return <RegisterView stats={await getMarketplaceStats()} />;
}
