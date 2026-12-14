import type { Metadata } from 'next';
import { InvestorSettingsView } from '@/views/investor/RecordsViews';

export const metadata: Metadata = { title: 'Account settings' };

export default function Page() {
  return <InvestorSettingsView />;
}
