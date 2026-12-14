import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ContactView } from '@/views/ContactView';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Business enquiries, campaign financing, partnership enquiries and investor relations — four routes, each with a stated response time.',
};

export default function ContactPage() {
  /*
   * The view reads `?subject=` to preselect a route. Without a boundary that
   * would opt the whole page out of static rendering.
   */
  return (
    <Suspense fallback={null}>
      <ContactView />
    </Suspense>
  );
}
