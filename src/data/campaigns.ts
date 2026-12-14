/**
 * Illustrative campaign data.
 *
 * NOTE: every figure here is design data for demonstration only. It is not a
 * record of platform activity, and no value should be presented to a user as
 * an actual transaction, offer or expected return.
 */

export type CampaignStatus =
  | 'Syndication open'
  | 'In review'
  | 'Funded'
  | 'Repaying'
  | 'Settled';

export type Campaign = {
  slug: string;
  name: string;
  category: 'Tabletop' | 'Hardware' | 'Design';
  status: CampaignStatus;
  blurb: string;
  story: string;
  /** Cumulative pledges to date, minor-unit free, display strings kept separate. */
  pledged: number;
  goal: number;
  capitalRequested: number | null;
  committed: number;
  deployed: number;
  investorCount: number;
  daysToClose: number | null;
  closesLabel: string;
  kickstarterUrl: string;
  photoLabel: string;
  /** Real artwork, when the campaign has it. Falls back to photoLabel. */
  photo?: string;
  photoAlt?: string;
  tint: string;
  tintText: string;
  featured?: boolean;
  spend?: { label: string; amount: number }[];
  documents?: { name: string; status: 'Uploaded' | 'In review' | 'Missing' }[];
  creator?: string;
  quote?: string;
};

export const campaigns: Campaign[] = [
  {
    slug: 'sphere-of-kings',
    name: 'Sphere of Kings',
    category: 'Tabletop',
    status: 'Syndication open',
    blurb:
      'Strategic royal board game financing its closing-window advertising push.',
    story:
      '[CAMPAIGN STORY — supplied by the creator.] The listing carries the creator’s own narrative, product scope and reward structure, followed by the marketing strategy the requested capital funds and the evidence behind it.',
    pledged: 214800,
    goal: 335000,
    capitalRequested: 85000,
    committed: 52000,
    deployed: 31000,
    investorCount: 4,
    daysToClose: 11,
    closesLabel: '11d',
    kickstarterUrl: 'https://www.kickstarter.com',
    photoLabel: 'Sphere of Kings — campaign photography',
    photo: '/campaigns/sphere-of-kings.webp',
    photoAlt: 'The Sphere of Kings spherical board game on a gold pedestal beside the campaign page',
    tint: '#EDE6FA',
    tintText: '#5B21B6',
    featured: true,
    creator: '[CREATOR NAME]',
    quote:
      'Every day we hold the spend, the pledge curve holds with it. The gap is cash timing, not demand.',
    spend: [
      { label: 'Paid acquisition', amount: 46000 },
      { label: 'Agency & creative', amount: 24000 },
      { label: 'Influencer & PR', amount: 15000 },
    ],
    documents: [
      { name: 'Shark Ready blueprint', status: 'Uploaded' },
      { name: 'Marketing plan', status: 'Uploaded' },
      { name: 'Financial summary', status: 'In review' },
    ],
  },
  {
    slug: 'campaign-02',
    name: '[CAMPAIGN NAME]',
    category: 'Hardware',
    status: 'Syndication open',
    blurb: 'Hardware campaign mid-syndication with two participants committed.',
    story: '[CAMPAIGN STORY — supplied by the creator.]',
    pledged: 96400,
    goal: 235000,
    capitalRequested: 40000,
    committed: 18000,
    deployed: 0,
    investorCount: 2,
    daysToClose: 18,
    closesLabel: '18d',
    kickstarterUrl: 'https://www.kickstarter.com',
    photoLabel: 'Product photo',
    photo: '/campaigns/hardware-circuit-navy.webp',
    photoAlt: 'Close-up of a navy and gold printed circuit board',
    tint: '#F5EEDC',
    tintText: '#8A6A12',
  },
  {
    slug: 'campaign-03',
    name: '[CAMPAIGN NAME]',
    category: 'Design',
    status: 'In review',
    blurb: 'In administrative review; documentation not yet released to investors.',
    story: '[CAMPAIGN STORY — supplied by the creator.]',
    pledged: 31200,
    goal: 173000,
    capitalRequested: null,
    committed: 0,
    deployed: 0,
    investorCount: 0,
    daysToClose: 26,
    closesLabel: '26d',
    kickstarterUrl: 'https://www.kickstarter.com',
    photoLabel: 'Product photo',
    photo: '/campaigns/design-sketch.webp',
    photoAlt: 'A hand sketching a product diagram in pencil on white paper',
    tint: '#E7EFEA',
    tintText: '#157F5B',
  },
  {
    slug: 'campaign-04',
    name: '[CAMPAIGN NAME]',
    category: 'Tabletop',
    status: 'Funded',
    blurb: 'Fully syndicated, with staged deployment underway against milestones.',
    story: '[CAMPAIGN STORY — supplied by the creator.]',
    pledged: 402100,
    goal: 457000,
    capitalRequested: 120000,
    committed: 120000,
    deployed: 84000,
    investorCount: 6,
    daysToClose: 6,
    closesLabel: '6d',
    kickstarterUrl: 'https://www.kickstarter.com',
    photoLabel: 'Campaign photo',
    photo: '/campaigns/tabletop-wooden.webp',
    photoAlt: 'Wooden board-game pieces on a playing board, shallow focus',
    tint: '#EDE6FA',
    tintText: '#5B21B6',
  },
  {
    slug: 'campaign-05',
    name: '[CAMPAIGN NAME]',
    category: 'Hardware',
    status: 'Repaying',
    blurb: 'In settlement: collections received, distributions being recorded.',
    story: '[CAMPAIGN STORY — supplied by the creator.]',
    pledged: 158900,
    goal: 158900,
    capitalRequested: 55000,
    committed: 55000,
    deployed: 55000,
    investorCount: 3,
    daysToClose: null,
    closesLabel: 'Closed',
    kickstarterUrl: 'https://www.kickstarter.com',
    photoLabel: 'Product photo',
    photo: '/campaigns/hardware-circuit-dark.webp',
    photoAlt: 'Macro photograph of a dark circuit board and processor',
    tint: '#F5EEDC',
    tintText: '#8A6A12',
  },
  {
    slug: 'campaign-06',
    name: '[CAMPAIGN NAME]',
    category: 'Design',
    status: 'Syndication open',
    blurb: 'Newly approved and open for investor participation this week.',
    story: '[CAMPAIGN STORY — supplied by the creator.]',
    pledged: 12600,
    goal: 140000,
    capitalRequested: 25000,
    committed: 4000,
    deployed: 0,
    investorCount: 1,
    daysToClose: 30,
    closesLabel: '30d',
    kickstarterUrl: 'https://www.kickstarter.com',
    photoLabel: 'Product photo',
    photo: '/campaigns/design-workshop.webp',
    photoAlt: 'A workshop table laid out with components and drawings',
    tint: '#E7EFEA',
    tintText: '#157F5B',
  },
];

export const marketplaceStats = {
  live: 24,
  syndicating: 9,
  capitalSought: '$2.1M',
  committedToDate: '$1.28M',
};

export const campaignFilters = [
  'All campaigns',
  'Tabletop',
  'Hardware',
  'Design',
  'Syndication open',
] as const;

export type CampaignFilter = (typeof campaignFilters)[number];

export function getCampaign(slug: string): Campaign | undefined {
  return campaigns.find((c) => c.slug === slug);
}

export function fundingPercent(c: Campaign): number {
  return Math.round((c.pledged / c.goal) * 100);
}
