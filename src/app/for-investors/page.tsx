import type { Metadata } from 'next';
import { ForInvestorsView } from '@/views/ForInvestorsView';

export const metadata: Metadata = {
  title: 'For investors',
  description:
    'Documented campaign financing opportunities, syndicated participation, staged capital deployment and reporting that keeps principal and earnings separate.',
};

export default function ForInvestorsPage() {
  return <ForInvestorsView />;
}
