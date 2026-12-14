import type { Metadata } from 'next';
import { FaqView } from '@/views/FaqView';

export const metadata: Metadata = {
  title: 'Frequently asked questions',
  description:
    'Campaign eligibility, investor participation, financing and repayment, Shark Ready documentation, partnerships, risk and account management.',
};

export default function FaqPage() {
  return <FaqView />;
}
