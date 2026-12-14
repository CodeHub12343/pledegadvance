/** Illustrative administration data. Not actual platform activity. */

export const adminNav = [
  {
    group: 'Operations',
    items: [
      { label: 'Overview', active: true },
      { label: 'Users' },
      { label: 'Campaign management', count: 4 },
      { label: 'Funding applications', count: 6 },
    ],
  },
  {
    group: 'Capital',
    items: [
      { label: 'Investor management' },
      { label: 'Investment syndication' },
      { label: 'Funding administration' },
      { label: 'Capital deployment', count: 2 },
      { label: 'Repayments' },
      { label: 'Distributions' },
    ],
  },
  {
    group: 'Intake',
    items: [
      { label: 'Partnership applications', count: 12 },
      { label: 'Shark Ready requests', count: 3 },
      { label: 'Documents' },
      { label: 'Transactions' },
    ],
  },
  {
    group: 'Platform',
    items: [
      { label: 'Reports & analytics' },
      { label: 'Notifications' },
      { label: 'Platform settings' },
      { label: 'Audit logs' },
    ],
  },
];

export const adminMetrics = [
  { label: 'Registered creators', value: '128', sub: '+9 this week', tone: 'ink' as const },
  { label: 'Registered investors', value: '47', sub: '31 verified', tone: 'ink' as const },
  { label: 'Active campaigns', value: '24', sub: '9 syndicating', tone: 'royal' as const },
  {
    label: 'Pending applications',
    value: '6',
    sub: '2 past the 5-day target',
    tone: 'danger' as const,
  },
  {
    label: 'Committed capital',
    value: '$1.28M',
    sub: 'Under administration',
    tone: 'ink' as const,
    spark: [12, 20, 34, 46, 58, 74, 96, 128],
  },
  { label: 'Deployed capital', value: '$842K', sub: '66% of committed', tone: 'gold' as const },
  {
    label: 'Outstanding principal',
    value: '$231K',
    sub: 'Across 11 campaigns',
    tone: 'success' as const,
  },
  {
    label: 'Earnings recorded',
    value: '$74K',
    sub: 'Distributed per agreement',
    tone: 'royal' as const,
  },
];

export type QueueKey = 'campaigns' | 'funding' | 'partnerships' | 'blueprints';

export const queues: Record<
  QueueKey,
  {
    label: string;
    columns: string[];
    rows: { cells: string[]; badge: { text: string; tone: 'warning' | 'danger' | 'success' | 'royal' | 'neutral' } }[];
  }
> = {
  campaigns: {
    label: 'Campaign submissions',
    columns: ['Campaign', 'Creator', 'Submitted', 'Capital sought', 'Status'],
    rows: [
      {
        cells: ['[CAMPAIGN NAME]', '[CREATOR NAME]', '09 Dec', '$40,000'],
        badge: { text: 'Documents missing', tone: 'warning' },
      },
      {
        cells: ['[CAMPAIGN NAME]', '[CREATOR NAME]', '07 Dec', '$25,000'],
        badge: { text: 'In review', tone: 'royal' },
      },
      {
        cells: ['[CAMPAIGN NAME]', '[CREATOR NAME]', '04 Dec', '$68,000'],
        badge: { text: 'Past target', tone: 'danger' },
      },
      {
        cells: ['[CAMPAIGN NAME]', '[CREATOR NAME]', '02 Dec', '$18,000'],
        badge: { text: 'Ready to approve', tone: 'success' },
      },
    ],
  },
  funding: {
    label: 'Funding applications',
    columns: ['Campaign', 'Requested', 'Committed', 'Structure', 'Status'],
    rows: [
      {
        cells: ['Sphere of Kings', '$85,000', '$52,000', 'Staged · 3 tranches'],
        badge: { text: 'Tranche 3 held', tone: 'warning' },
      },
      {
        cells: ['[CAMPAIGN NAME]', '$40,000', '$18,000', 'Staged · 2 tranches'],
        badge: { text: 'Syndicating', tone: 'royal' },
      },
      {
        cells: ['[CAMPAIGN NAME]', '$120,000', '$120,000', 'Staged · 4 tranches'],
        badge: { text: 'Fully committed', tone: 'success' },
      },
    ],
  },
  partnerships: {
    label: 'Partnership applications',
    columns: ['Applicant', 'Track', 'Received', 'Capacity', 'Status'],
    rows: [
      {
        cells: ['[ORGANIZATION]', 'Founding investor', '10 Dec', '$2.5M indicative'],
        badge: { text: 'Qualification review', tone: 'royal' },
      },
      {
        cells: ['[ORGANIZATION]', 'Licensed lending partner', '08 Dec', 'Licence pending'],
        badge: { text: 'Awaiting documents', tone: 'warning' },
      },
      {
        cells: ['[ORGANIZATION]', 'Technology partner', '06 Dec', 'Integration scope'],
        badge: { text: 'Meeting booked', tone: 'success' },
      },
      {
        cells: ['[ORGANIZATION]', 'White-label partner', '01 Dec', 'Under NDA'],
        badge: { text: 'Declined', tone: 'neutral' },
      },
    ],
  },
  blueprints: {
    label: 'Shark Ready requests',
    columns: ['Creator', 'Campaign', 'Requested', 'Payment', 'Status'],
    rows: [
      {
        cells: ['[CREATOR NAME]', 'Sphere of Kings', '21 Nov', '$500 received'],
        badge: { text: 'With Rabbit Capital', tone: 'royal' },
      },
      {
        cells: ['[CREATOR NAME]', '[CAMPAIGN NAME]', '05 Dec', '$500 invoiced'],
        badge: { text: 'Awaiting payment', tone: 'warning' },
      },
      {
        cells: ['[CREATOR NAME]', '[CAMPAIGN NAME]', '28 Nov', '$500 received'],
        badge: { text: 'Uploaded · release?', tone: 'success' },
      },
    ],
  },
};

export const alerts = [
  {
    tone: 'danger' as const,
    title: '2 applications past the 5-day review target',
    body: 'Both are campaign submissions awaiting a first assessment.',
  },
  {
    tone: 'warning' as const,
    title: 'Tranche 3 on Sphere of Kings is held',
    body: 'A revised final-week spend breakdown was requested on 07 Dec.',
  },
  {
    tone: 'warning' as const,
    title: '16 investors not yet verified',
    body: 'Unverified accounts cannot see documentation or commit capital.',
  },
];

export const financialControls = [
  {
    label: 'Advance ceiling per campaign',
    value: '$100,000',
    note: 'Preliminary discussion figure',
  },
  { label: 'Investor earnings band', value: '3–15%', note: 'Graduated, per agreement' },
  { label: 'Deployment trigger', value: '20% of cumulative pledges', note: 'One rule of several' },
  { label: 'Target settlement cycle', value: '45 days', note: 'Subject to collections' },
  { label: 'Blueprint service fee', value: '$500', note: 'Third party, manual' },
  { label: 'Investor eligibility gate', value: 'Counsel review', note: 'Not yet enabled' },
];

export const auditLog = [
  {
    when: '10 Dec 14:22',
    actor: 'admin@pledgeadvance',
    action: 'Held tranche 3 · Sphere of Kings',
    ref: 'AUD-8841',
  },
  {
    when: '10 Dec 11:04',
    actor: 'admin@pledgeadvance',
    action: 'Released document · Marketing plan v3',
    ref: 'AUD-8839',
  },
  {
    when: '09 Dec 16:48',
    actor: 'system',
    action: 'Recorded deployment · $16,000',
    ref: 'AUD-8835',
  },
  {
    when: '08 Dec 09:12',
    actor: 'admin@pledgeadvance',
    action: 'Changed setting · earnings band 3–20% → 3–15%',
    ref: 'AUD-8829',
  },
];

export const capitalColumns = [
  { committed: 18, deployed: 8, earnings: 2 },
  { committed: 24, deployed: 12, earnings: 3 },
  { committed: 30, deployed: 16, earnings: 4 },
  { committed: 36, deployed: 21, earnings: 5 },
  { committed: 44, deployed: 26, earnings: 6 },
  { committed: 52, deployed: 32, earnings: 7 },
  { committed: 58, deployed: 38, earnings: 8 },
  { committed: 64, deployed: 44, earnings: 10 },
];

export const capitalColumnLabels = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
