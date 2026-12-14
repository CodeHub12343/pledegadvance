import type { Metadata } from 'next';
import { AboutView } from '@/views/AboutView';

export const metadata: Metadata = {
  title: 'About',
  description:
    'PledgeAdvance is a crowdfunding finance marketplace by Creative Design Networks: the vision, the business model, the principles the product obeys and what lies ahead.',
};

export default function AboutPage() {
  return <AboutView />;
}
