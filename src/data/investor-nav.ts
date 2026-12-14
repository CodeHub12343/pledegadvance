import type { NavGroup } from '@/components/portal/PortalShell';

export const investorNavigation: NavGroup[] = [
  {
    group: 'Portfolio',
    items: [
      { label: 'Investor overview', href: '/investor' },
      { label: 'My investments', href: '/investor/portfolio' },
      { label: 'Returns & distributions', href: '/investor/distributions' },
    ],
  },
  {
    group: 'Marketplace',
    items: [
      { label: 'Explore opportunities', href: '/investor/opportunities', count: 9 },
      { label: 'Investment syndication', href: '/investor/syndication' },
      { label: 'Commitments', href: '/investor/commitments', count: 3 },
    ],
  },
  {
    group: 'Capital',
    items: [
      { label: 'Capital deployment', href: '/investor/deployment' },
      { label: 'Transactions', href: '/investor/transactions' },
      { label: 'Documents', href: '/investor/documents' },
    ],
  },
  {
    group: 'Account',
    items: [
      { label: 'Notifications', href: '/investor/notifications', count: 4 },
      { label: 'Settings', href: '/investor/settings' },
    ],
  },
];
