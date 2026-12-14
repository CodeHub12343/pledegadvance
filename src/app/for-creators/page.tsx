import type { Metadata } from 'next';
import { ForCreatorsView } from '@/views/ForCreatorsView';

export const metadata: Metadata = {
  title: 'For campaign creators',
  description:
    'Marketing capital during the campaign window: eligibility, documentation, the application process, staged release and the optional Shark Ready Investor Blueprint.',
};

export default function ForCreatorsPage() {
  return <ForCreatorsView />;
}
