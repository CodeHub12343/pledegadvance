/** Illustrative investor-portal data. Not actual platform activity. */

export const investorNav = [
  {
    group: 'Portfolio',
    items: [
      { label: 'Investor overview', active: true },
      { label: 'My investments' },
      { label: 'Returns & distributions' },
    ],
  },
  {
    group: 'Marketplace',
    items: [
      { label: 'Explore opportunities', count: 9 },
      { label: 'Investment syndication' },
      { label: 'Commitments', count: 3 },
    ],
  },
  {
    group: 'Capital',
    items: [
      { label: 'Capital deployment' },
      { label: 'Transactions' },
      { label: 'Documents' },
    ],
  },
  {
    group: 'Account',
    items: [{ label: 'Notifications', count: 4 }, { label: 'Settings' }],
  },
];

export const capitalStateStrip = [
  {
    state: '01',
    label: 'Committed',
    value: '$186,000',
    note: 'Signed commitments, including capital not yet called.',
    tone: 'ink' as const,
  },
  {
    state: '02',
    label: 'Deployed',
    value: '$142,500',
    note: 'Released to campaigns against approved milestones.',
    tone: 'gold' as const,
  },
  {
    state: '03',
    label: 'Principal repaid',
    value: '$96,400',
    note: 'Returned from collections before any earnings.',
    tone: 'success' as const,
  },
  {
    state: '04',
    label: 'Investor earnings',
    value: '$8,240',
    note: 'Recorded per agreement. Never guaranteed, never projected.',
    tone: 'royal' as const,
  },
];

export const investorMetrics = [
  {
    label: 'Active positions',
    value: '7',
    sub: 'Across 5 categories',
    tone: 'ink' as const,
  },
  {
    label: 'Capital awaiting deployment',
    value: '$43,500',
    sub: 'Committed, not yet called',
    tone: 'royal' as const,
  },
  {
    label: 'Decisions pending',
    value: '3',
    sub: 'Two close within 7 days',
    tone: 'danger' as const,
  },
  {
    label: 'Verification',
    value: 'Current',
    sub: 'Re-verification due 14 Mar 2027',
    tone: 'success' as const,
  },
];

export type PositionStatus = 'Deploying' | 'Repaying' | 'Settled' | 'Pending decision';

export const positions: {
  campaign: string;
  category: string;
  status: PositionStatus;
  committed: string;
  deployed: string;
  repaid: string;
  earnings: string;
  share: string;
  group: 'active' | 'completed' | 'pending';
}[] = [
  {
    campaign: 'Sphere of Kings',
    category: 'Tabletop',
    status: 'Deploying',
    committed: '$20,000',
    deployed: '$12,000',
    repaid: '$0',
    earnings: '$0',
    share: '38.5%',
    group: 'active',
  },
  {
    campaign: '[CAMPAIGN NAME]',
    category: 'Hardware',
    status: 'Repaying',
    committed: '$35,000',
    deployed: '$35,000',
    repaid: '$28,600',
    earnings: '$1,980',
    share: '24.0%',
    group: 'active',
  },
  {
    campaign: '[CAMPAIGN NAME]',
    category: 'Design',
    status: 'Deploying',
    committed: '$18,500',
    deployed: '$9,500',
    repaid: '$0',
    earnings: '$0',
    share: '18.3%',
    group: 'active',
  },
  {
    campaign: '[CAMPAIGN NAME]',
    category: 'Tabletop',
    status: 'Settled',
    committed: '$42,000',
    deployed: '$42,000',
    repaid: '$42,000',
    earnings: '$3,780',
    share: '31.0%',
    group: 'completed',
  },
  {
    campaign: '[CAMPAIGN NAME]',
    category: 'Hardware',
    status: 'Settled',
    committed: '$26,000',
    deployed: '$26,000',
    repaid: '$25,800',
    earnings: '$2,480',
    share: '19.2%',
    group: 'completed',
  },
];

export const distributions = [
  {
    date: '10 Dec',
    campaign: '[CAMPAIGN NAME]',
    kind: 'Principal repayment',
    amount: '+$8,600',
    tone: 'success' as const,
    ref: 'RPY-3182-PRN',
  },
  {
    date: '10 Dec',
    campaign: '[CAMPAIGN NAME]',
    kind: 'Investor earnings',
    amount: '+$640',
    tone: 'gold' as const,
    ref: 'DST-3182-ERN',
  },
  {
    date: '05 Dec',
    campaign: 'Sphere of Kings',
    kind: 'Capital call · tranche 2',
    amount: '−$6,000',
    tone: 'danger' as const,
    ref: 'CAL-3164-DEP',
  },
  {
    date: '28 Nov',
    campaign: '[CAMPAIGN NAME]',
    kind: 'Principal repayment',
    amount: '+$11,200',
    tone: 'success' as const,
    ref: 'RPY-3121-PRN',
  },
];

export const pendingDecisions = [
  { campaign: 'Sphere of Kings', closes: 'in 11 days', sought: '$33,000 remaining' },
  { campaign: '[CAMPAIGN NAME]', closes: 'in 4 days', sought: '$22,000 remaining' },
  { campaign: '[CAMPAIGN NAME]', closes: 'in 6 days', sought: '$25,000 remaining' },
];
