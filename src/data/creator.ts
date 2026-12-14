/** Illustrative creator-portal data. Not actual platform activity. */

export const creatorNav = [
  {
    group: 'Campaigns',
    items: [
      { label: 'Overview', active: true },
      { label: 'My campaigns' },
      { label: 'Add campaign' },
      { label: 'Marketing plans' },
    ],
  },
  {
    group: 'Financing',
    items: [
      { label: 'Funding applications', count: 1 },
      { label: 'Funding activity' },
      { label: 'Repayment schedule' },
    ],
  },
  {
    group: 'Evidence',
    items: [
      { label: 'Investment documents', count: 2 },
      { label: 'Shark Ready blueprint' },
    ],
  },
  {
    group: 'Account',
    items: [{ label: 'Messages', count: 2 }, { label: 'Notifications' }, { label: 'Settings' }],
  },
];

export const creatorMetrics = [
  {
    label: 'Financing requested',
    value: '$85,000',
    sub: 'Across 1 application',
    tone: 'ink' as const,
  },
  {
    label: 'Approved funding',
    value: '$52,000',
    sub: '61% of request',
    tone: 'royal' as const,
    spark: [2, 6, 9, 14, 20, 31, 44, 52],
  },
  {
    label: 'Deployed to date',
    value: '$31,000',
    sub: '2 of 3 tranches released',
    tone: 'gold' as const,
  },
  {
    label: 'Outstanding obligation',
    value: '$31,000',
    sub: 'Principal, before earnings',
    tone: 'success' as const,
  },
];

export const applicationSteps = [
  { label: 'Campaign submitted', when: '18 Nov', state: 'done' as const },
  { label: 'Documents uploaded', when: '21 Nov', state: 'done' as const },
  { label: 'Administrative review', when: '26 Nov', state: 'done' as const },
  { label: 'Syndication open', when: '01 Dec', state: 'current' as const },
  { label: 'Fully committed', when: 'Pending', state: 'upcoming' as const },
  { label: 'Settlement', when: 'Pending', state: 'upcoming' as const },
];

export const fundingActivity = [
  {
    date: '09 Dec',
    event: 'Tranche 2 released',
    detail: 'Paid acquisition',
    amount: '+$16,000',
    tone: 'success' as const,
    ref: 'TRN-2049-DEP',
  },
  {
    date: '05 Dec',
    event: 'Investor D committed',
    detail: '19.2% participation',
    amount: '+$10,000',
    tone: 'royal' as const,
    ref: 'CMT-2044-IVD',
  },
  {
    date: '02 Dec',
    event: 'Tranche 1 released',
    detail: 'Agency retainer',
    amount: '+$15,000',
    tone: 'success' as const,
    ref: 'TRN-2031-DEP',
  },
  {
    date: '01 Dec',
    event: 'Investor C committed',
    detail: '18.3% participation',
    amount: '+$9,500',
    tone: 'royal' as const,
    ref: 'CMT-2028-IVC',
  },
  {
    date: '26 Nov',
    event: 'Application approved',
    detail: 'Opened for syndication',
    amount: '—',
    tone: 'muted' as const,
    ref: 'APP-1994-APV',
  },
];

export const creatorActions = [
  {
    title: 'Revise the final-week spend breakdown',
    due: 'Overdue · requested 07 Dec',
    state: 'overdue' as const,
  },
  {
    title: 'Upload the updated financial summary',
    due: 'Due 14 Dec',
    state: 'open' as const,
  },
  {
    title: 'Confirm the agency invoice for tranche 2',
    due: 'Completed 10 Dec',
    state: 'done' as const,
  },
];

export const creatorDocuments = [
  { name: 'Shark Ready blueprint', version: 'v2', status: 'Released to investors' as const },
  { name: 'Marketing plan', version: 'v3', status: 'Released to investors' as const },
  { name: 'Financial summary', version: 'v1', status: 'In review' as const },
  { name: 'Reward fulfilment plan', version: '—', status: 'Missing' as const },
];

export const blueprintSteps = [
  { label: 'Request the service', detail: 'Submit campaign details to Shark Ready', state: 'done' as const },
  { label: 'Pay $500', detail: 'Invoiced and recorded by an administrator', state: 'done' as const },
  { label: 'Blueprint prepared', detail: 'By Rabbit Capital, outside the platform', state: 'current' as const },
  { label: 'Upload and release', detail: 'Visible to verified investors on approval', state: 'upcoming' as const },
];

export const creatorMessages = [
  {
    from: 'PledgeAdvance review team',
    when: '2h ago',
    text: 'The revised spend breakdown is the last item holding tranche 3.',
    unread: true,
  },
  {
    from: 'Investor D',
    when: 'Yesterday',
    text: 'Received the blueprint, thank you. One question on reward fulfilment timing.',
    unread: true,
  },
];
