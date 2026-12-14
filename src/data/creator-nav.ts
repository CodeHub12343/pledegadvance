import type { NavGroup } from '@/components/portal/PortalShell';

export const creatorNavigation: NavGroup[] = [
  {
    group: 'Campaigns',
    items: [
      { label: 'Overview', href: '/creator' },
      { label: 'My campaigns', href: '/creator/campaigns' },
      { label: 'Add campaign', href: '/creator/campaigns/new' },
      { label: 'Marketing plans', href: '/creator/marketing-plan' },
    ],
  },
  {
    group: 'Financing',
    items: [
      { label: 'Funding applications', href: '/creator/applications', count: 1 },
      { label: 'Funding activity', href: '/creator/funding' },
    ],
  },
  {
    group: 'Evidence',
    items: [
      { label: 'Investment documents', href: '/creator/documents', count: 2 },
      { label: 'Shark Ready blueprint', href: '/creator/shark-ready' },
    ],
  },
  {
    group: 'Account',
    items: [
      { label: 'Messages', href: '/creator/messages', count: 2 },
      { label: 'Notifications', href: '/creator/notifications', count: 3 },
      { label: 'Settings', href: '/creator/settings' },
    ],
  },
];
