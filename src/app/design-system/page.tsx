import type { Metadata } from 'next';
import { DesignSystemView } from '@/views/DesignSystemView';

export const metadata: Metadata = {
  title: 'Design system',
  description:
    'The PledgeAdvance design language: colour, typography, spacing, components, financial data patterns, states and responsive rules.',
};

export default function DesignSystemPage() {
  return <DesignSystemView />;
}
