import type { NavGroup } from '@/components/portal/PortalShell';

export const adminNavigation: NavGroup[] = [
  {
    group: 'Operations',
    items: [
      { label: 'Overview', href: '/admin' },
      { label: 'Users', href: '/admin/users' },
      { label: 'Campaign management', href: '/admin/campaigns', count: 4 },
      { label: 'Funding applications', href: '/admin/applications', count: 6 },
    ],
  },
  {
    group: 'Capital',
    items: [
      { label: 'Investor management', href: '/admin/investors' },
      { label: 'Funding administration', href: '/admin/funding' },
      { label: 'Repayments', href: '/admin/repayments' },
      { label: 'Distributions', href: '/admin/distributions' },
    ],
  },
  {
    group: 'Intake',
    items: [
      { label: 'Partnership applications', href: '/admin/partnerships', count: 12 },
      { label: 'Shark Ready requests', href: '/admin/shark-ready', count: 3 },
      { label: 'Documents', href: '/admin/documents' },
      { label: 'Transactions', href: '/admin/transactions' },
    ],
  },
  {
    group: 'Platform',
    items: [
      { label: 'Reports & analytics', href: '/admin/reports' },
      { label: 'Platform settings', href: '/admin/settings' },
      { label: 'Audit logs', href: '/admin/audit' },
    ],
  },
];
