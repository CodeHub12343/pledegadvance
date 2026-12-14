import type { Metadata } from 'next';
import { CreatorSettingsView } from '@/views/creator/AccountViews';

export const metadata: Metadata = { title: 'Account settings' };

export default function Page() {
  return <CreatorSettingsView />;
}
