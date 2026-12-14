import type { Metadata } from 'next';
import { LifecycleView } from '@/views/LifecycleView';

export const metadata: Metadata = {
  title: 'How it works',
  description:
    'The ten-stage campaign financing lifecycle: review, syndication, staged capital deployment, performance monitoring, repayment and settlement.',
};

export default function HowItWorksPage() {
  return <LifecycleView />;
}
