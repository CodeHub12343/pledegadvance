/** The ten partnership tracks and their qualification criteria. */

export type PartnershipTrack = {
  no: string;
  slug: string;
  name: string;
  audience: string;
  blurb: string;
  qualification: string;
  documents: string;
  firstStep: string;
  accent: 'royal' | 'gold';
};

export const partnershipTracks: PartnershipTrack[] = [
  {
    no: '01',
    slug: 'founding-investor',
    name: 'Founding investor',
    audience: 'Investor',
    blurb: 'Back the formation of the marketplace itself rather than one campaign.',
    qualification: 'Qualified investor status, gated per counsel',
    documents: 'Capacity confirmation',
    firstStep: 'Expression of interest',
    accent: 'royal',
  },
  {
    no: '02',
    slug: 'licensed-lending-partner',
    name: 'Licensed lending partner',
    audience: 'Institution',
    blurb: 'Regulated lenders supplying capital through compliant structures.',
    qualification: 'Active lending licence in operating states',
    documents: 'Licence, policy pack',
    firstStep: 'Institutional review call',
    accent: 'royal',
  },
  {
    no: '03',
    slug: 'marketing-partner',
    name: 'Marketing partner',
    audience: 'Agency',
    blurb: 'Crowdfunding agencies and media buyers running the funded spend.',
    qualification: 'Verifiable campaign portfolio',
    documents: 'Case studies, rate card',
    firstStep: 'Capability review',
    accent: 'royal',
  },
  {
    no: '04',
    slug: 'strategic-corporate-partner',
    name: 'Strategic corporate partner',
    audience: 'Corporate',
    blurb: 'Companies supporting the crowdfunding finance ecosystem commercially.',
    qualification: 'Named executive sponsor and commercial fit',
    documents: 'Partnership brief',
    firstStep: 'Introductory meeting',
    accent: 'royal',
  },
  {
    no: '05',
    slug: 'technology-partner',
    name: 'Technology partner',
    audience: 'Vendor',
    blurb: 'Payments, identity verification, analytics and financial infrastructure.',
    qualification: 'Production-grade integration',
    documents: 'API docs, security posture',
    firstStep: 'Technical scoping',
    accent: 'gold',
  },
  {
    no: '06',
    slug: 'campaign-financing',
    name: 'Campaign financing',
    audience: 'Creator',
    blurb: 'Creators applying for marketing capital against a live campaign.',
    qualification: 'Campaign data and marketing plan',
    documents: 'Marketing plan, financials',
    firstStep: 'Financing application',
    accent: 'gold',
  },
  {
    no: '07',
    slug: 'creator-network',
    name: 'Crowdfunding creator network',
    audience: 'Creator',
    blurb: 'A standing network of creators for financing, services and peer knowledge.',
    qualification: 'Open registration',
    documents: 'None',
    firstStep: 'Register',
    accent: 'gold',
  },
  {
    no: '08',
    slug: 'advisory-board',
    name: 'Advisory board member',
    audience: 'Individual',
    blurb: 'Operators in crowdfunding, lending, compliance or marketing.',
    qualification: 'Senior sector experience',
    documents: 'Biography',
    firstStep: 'Introductory meeting',
    accent: 'royal',
  },
  {
    no: '09',
    slug: 'white-label-partner',
    name: 'White-label partner',
    audience: 'Platform',
    blurb: 'License the infrastructure and run it under your own brand.',
    qualification: 'Volume and operating model review',
    documents: 'Business case',
    firstStep: 'Commercial discussion',
    accent: 'royal',
  },
  {
    no: '10',
    slug: 'partnership-meeting',
    name: 'Schedule a partnership meeting',
    audience: 'Any',
    blurb: 'A direct conversation when none of the nine tracks fits cleanly.',
    qualification: 'None — request a time',
    documents: 'None',
    firstStep: 'Request a time',
    accent: 'gold',
  },
];

export const foundingInvestorDetails = [
  {
    title: 'Opportunity overview',
    body: 'Marketplace vision, capital requirements, and the role founding capital plays in reaching operating scale.',
  },
  {
    title: 'Potential structures',
    body: 'Equity, convertible and facility-based arrangements have all been discussed. Nothing is fixed; terms are negotiated individually.',
  },
  {
    title: 'Investor qualification',
    body: 'Eligibility gating is configurable and will follow counsel-approved requirements before any offer is made.',
  },
  {
    title: 'What we ask for',
    body: 'An expression of interest, indicative capacity, and a conversation under NDA before any documentation moves.',
  },
];

export const partnershipProcess = [
  {
    no: '01',
    title: 'Apply in one shared form',
    body: 'Name, organization, track, indicative capacity and what you want to build with us. Fields adapt to the track; licensing and credentials upload where the track requires them.',
    accent: 'royal' as const,
  },
  {
    no: '02',
    title: 'Qualification against criteria',
    body: 'An administrator checks the track’s stated requirements, records internal notes, and either approves, declines or asks for more information — all tracked in the admin console.',
    accent: 'royal' as const,
  },
  {
    no: '03',
    title: 'Conversation, then documents',
    body: 'A meeting before paperwork. Detailed materials move under NDA, and commercial terms are negotiated per partner rather than published.',
    accent: 'gold' as const,
  },
  {
    no: '04',
    title: 'Status you can follow',
    body: 'Every applicant keeps a status view and a record of correspondence, so nothing depends on remembering which email thread it was in.',
    accent: 'gold' as const,
  },
];

export const applicationStatus = [
  { label: 'Submitted', detail: 'Expression of interest received', state: 'done' as const },
  { label: 'Qualification review', detail: 'Criteria checked, internal notes recorded', state: 'current' as const },
  { label: 'Introductory meeting', detail: 'Scheduled with the team', state: 'upcoming' as const },
  { label: 'Documentation under NDA', detail: 'Subject to counsel review', state: 'upcoming' as const },
];
