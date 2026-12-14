/**
 * Business context surfaced in the product.
 *
 * IMPORTANT: these are administrator-configurable settings and discussion
 * figures, not fixed product terms. The UI must present them as settings with
 * audit history, never as guaranteed outcomes.
 */

export const platformTerms = {
  fundraisingTarget: '$50M',
  fundraisingTargetNote: 'Proposed fundraising target under discussion',
  earningsBand: '3–15%',
  earningsBandNote: 'Graduated return band under discussion',
  targetCycle: '~45 days',
  targetCycleNote: 'Target cycle, subject to collections and settlement terms',
  blueprintPrice: '$500',
  blueprintNote: 'Shark Ready Investor Blueprint, via Rabbit Capital',
  advanceCeiling: '$100,000',
  advanceCeilingNote: 'Preliminary discussion only — configurable per agreement',
  advanceTerm: '90 days',
  deploymentTrigger: '20% of cumulative pledges',
  deploymentTriggerNote: 'One configurable rule among several',
};

export const lifecycleStages = [
  {
    no: '01',
    title: 'Campaign submitted',
    body: 'Creator registers and files campaign data',
    phase: 'review' as const,
  },
  { no: '02', title: 'Administrative review', body: 'Plan, documents and capital request assessed', phase: 'review' as const },
  { no: '03', title: 'Approved & documented', body: 'Blueprint and terms attached', phase: 'review' as const },
  { no: '04', title: 'Syndication open', body: 'Verified investors review the opportunity', phase: 'review' as const },
  { no: '05', title: 'Capital committed', body: 'One or more investors commit', phase: 'review' as const },
  { no: '06', title: 'Staged deployment', body: 'Released against approved milestones', phase: 'capital' as const },
  { no: '07', title: 'Performance monitored', body: 'Pledge velocity and spend tracked', phase: 'capital' as const },
  { no: '08', title: 'Collections received', body: 'Campaign proceeds settle to the creator', phase: 'capital' as const },
  { no: '09', title: 'Repayment & distributions', body: 'Calculated from the governing agreement', phase: 'capital' as const },
  { no: '10', title: 'Reconciled & closed', body: 'Records archived to the audit trail', phase: 'capital' as const },
];

export const syndicateParticipants = [
  { label: 'Investor A', when: 'committed 21 Nov', amount: 20000, share: 38.5, color: '#2E1065' },
  { label: 'Investor B', when: 'committed 24 Nov', amount: 12500, share: 24.0, color: '#5B21B6' },
  { label: 'Investor C', when: 'committed 01 Dec', amount: 9500, share: 18.3, color: '#7C3AED' },
  { label: 'Investor D', when: 'committed 05 Dec', amount: 10000, share: 19.2, color: '#C9961B' },
];

export const tranches = [
  {
    no: '01',
    name: 'On approval',
    note: 'Agency retainer · released 02 Dec',
    status: 'Released' as const,
    amount: 15000,
  },
  {
    no: '02',
    name: 'Pledge threshold reached',
    note: 'Paid acquisition · released 09 Dec',
    status: 'Released' as const,
    amount: 16000,
  },
  {
    no: '03',
    name: 'Final-week spend',
    note: 'Awaiting revised breakdown',
    status: 'Held' as const,
    amount: 21000,
  },
];

export const settlementOrder = [
  { step: 1, label: 'Campaign proceeds collected', amount: '$214,800', tone: 'onDark' as const },
  { step: 2, label: 'Principal returned to investors', amount: '$31,000', tone: 'success' as const },
  { step: 3, label: 'Investor earnings distributed', amount: '$2,480', tone: 'gold' as const },
  { step: 4, label: 'Platform fees recorded', amount: 'Per agreement', tone: 'onDark' as const },
  { step: 5, label: 'Balance retained by creator', amount: '$181,320', tone: 'onDark' as const },
];

export const capitalStates = [
  {
    tag: 'State 01',
    value: '$1.28M',
    label: 'Committed',
    note: 'Pledged by investors under signed terms, not yet released.',
    tone: 'ink' as const,
  },
  {
    tag: 'State 02',
    value: '$842K',
    label: 'Deployed',
    note: 'Released in tranches against approved campaign milestones.',
    tone: 'gold' as const,
  },
  {
    tag: 'State 03',
    value: '$611K',
    label: 'Principal repaid',
    note: 'Capital returned from collections, before anything else is paid.',
    tone: 'success' as const,
  },
  {
    tag: 'State 04',
    value: '$74K',
    label: 'Investor earnings',
    note: 'Distributed last, per agreement — never guaranteed, never implied.',
    tone: 'royal' as const,
  },
];

export const riskCopy = {
  short:
    'Campaign financing carries real risk. Campaigns miss goals, collections fail, and capital can be lost in whole or in part. PledgeAdvance does not offer guaranteed returns and does not provide investment advice.',
  regulatory:
    'Securities, broker-dealer, funding-portal and money-transmission questions are under legal review. Eligibility gating and financial terms are administrator-configurable so the platform follows counsel-approved requirements — nothing here is an offer to sell securities.',
  investor:
    'Campaign financing is speculative. Pledges may fail to collect, campaigns may not deliver, and committed capital may be lost in whole or in part. PledgeAdvance presents illustrative figures, does not provide investment advice and guarantees no outcome. Each participation is governed by its own signed agreement, and eligibility is subject to counsel-approved requirements.',
  campaign:
    'Campaign financing is high risk. Campaigns may miss their goal, collections may fail and capital may not be returned. Returns are not guaranteed, and each participation is governed by its own signed agreement.',
  configurable:
    'No two campaigns are financed identically. Advance limits, investor return ranges, the target cycle and the deployment illustration are business context — surfaced as administrator-controlled settings with audit history, never hardcoded product terms.',
};
