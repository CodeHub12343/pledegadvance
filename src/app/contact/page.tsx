import type { Metadata } from 'next';
import { ContactView } from '@/views/ContactView';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Business enquiries, campaign financing, partnership enquiries and investor relations — four routes, each with a stated response time.',
};

export default function ContactPage() {
  return <ContactView />;
}
