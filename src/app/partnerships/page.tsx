import type { Metadata } from 'next';
import { PartnershipsView } from '@/views/PartnershipsView';

export const metadata: Metadata = {
  title: 'Partnership opportunities',
  description:
    'Ten partnership tracks for investors, licensed lenders, agencies, corporations and technology providers, with one shared application experience.',
};

export default function PartnershipsPage() {
  return <PartnershipsView />;
}
