import { partnershipTracks, type PartnershipTrack } from './partnerships';

/**
 * Per-track page content. Each track gets its own page, its own argument and
 * its own form shape — what is shared is the application experience, not the
 * story.
 */
export type TrackLayout = 'capital' | 'operational' | 'technical' | 'creator' | 'meeting';

export type TrackDetail = {
  slug: string;
  layout: TrackLayout;
  /** Three display lines; the middle line is set in italic serif. */
  headline: [string, string, string];
  lede: string;
  stats: { value: string; label: string; gold?: boolean }[];
  opening: string;
  value: { no: string; title: string; body: string; meta: string }[];
  specificsTitle: string;
  specifics: { title: string; body: string }[];
  requirements: { label: string; value: string }[];
  expectations: string[];
  formTitle: string;
  formNote: string;
  cta: [string, string];
};

export const trackDetails: TrackDetail[] = [
  {
    slug: 'founding-investor',
    layout: 'capital',
    headline: ['Back the', 'marketplace', 'itself.'],
    lede: 'Founding capital builds the platform, the operating team and the financing capacity the model depends on — not a single campaign.',
    stats: [
      { value: '$50M', label: 'Proposed fundraising target', gold: true },
      { value: 'Negotiated', label: 'Structure per investor' },
      { value: '5 days', label: 'First response' },
      { value: 'Under NDA', label: 'Detailed materials' },
    ],
    opening:
      'PledgeAdvance is at formation. Founding investors are backing a marketplace thesis — that crowdfunding needs a capital layer — rather than the performance of any one campaign in it.',
    value: [
      {
        no: '01',
        title: 'A marketplace position, not a campaign position',
        body: 'Campaign financing returns are campaign-specific and short. A founding position is in the platform that administers them: the review process, the syndication records, the settlement infrastructure and the partner network.',
        meta: 'The thesis',
      },
      {
        no: '02',
        title: 'Capital requirements, stated openly',
        body: 'A $50M fundraising target has been proposed. What that supports — financing capacity, operations, compliance work and partner acquisition — is set out in the materials released under NDA.',
        meta: 'Use of funds',
      },
      {
        no: '03',
        title: 'Terms negotiated individually',
        body: 'Equity, convertible and facility-based arrangements have all been discussed. Nothing is fixed, nothing is published, and no structure is offered as standard.',
        meta: 'Structure',
      },
      {
        no: '04',
        title: 'Eligibility gated, not assumed',
        body: 'Investor qualification will follow counsel-approved requirements. Securities questions are under legal review, and no offer is made until that review concludes.',
        meta: 'Compliance',
      },
    ],
    specificsTitle: 'Structures under discussion',
    specifics: [
      {
        title: 'Equity participation',
        body: 'A direct position in the operating company, sized against the raise and the stage at which the commitment is made.',
      },
      {
        title: 'Convertible instrument',
        body: 'Capital now, conversion on a later priced round, with terms agreed individually rather than offered as a standard note.',
      },
      {
        title: 'Financing facility',
        body: 'Capital supplied specifically for campaign advances, with its own return and security arrangements, separate from equity in the platform.',
      },
      {
        title: 'Blended arrangement',
        body: 'A combination, where an investor wants both a platform position and deployment into campaign financing.',
      },
    ],
    requirements: [
      { label: 'Qualification', value: 'Qualified investor status, gated per counsel' },
      { label: 'Documents', value: 'Indicative capacity confirmation' },
      { label: 'First step', value: 'Expression of interest, then a call under NDA' },
      { label: 'Timeline', value: 'Response in 5 business days' },
    ],
    expectations: [
      'A conversation under NDA before any documentation moves.',
      'Indicative capacity, not a committed amount, at first contact.',
      'No offer is made and no agreement exists until one is signed.',
    ],
    formTitle: 'Expression of interest',
    formNote: 'This is not a subscription, a commitment or a reservation. It opens a conversation.',
    cta: ['Back the capital', 'layer of crowdfunding.'],
  },
  {
    slug: 'licensed-lending-partner',
    layout: 'operational',
    headline: ['Lend through', 'compliant', 'structures.'],
    lede: 'Regulated lenders supplying capital into campaign financing, with the licensing and operating discipline the arrangement requires.',
    stats: [
      { value: 'Licensed', label: 'In operating states' },
      { value: 'Per facility', label: 'Terms negotiated', gold: true },
      { value: '5 days', label: 'First response' },
      { value: 'Counsel-led', label: 'Compliance review' },
    ],
    opening:
      'Campaign financing raises lending, securities and money-transmission questions that a licensed institution is built to handle. We would rather work inside your compliance framework than around it.',
    value: [
      {
        no: '01',
        title: 'Origination without the acquisition cost',
        body: 'Campaigns arrive already reviewed, documented and assessed against a marketing plan. You see a pipeline of short-duration, evidence-backed financing requests rather than raw applications.',
        meta: 'Pipeline',
      },
      {
        no: '02',
        title: 'Short, self-liquidating duration',
        body: 'Campaign advances settle from collections, with a target cycle of around 45 days under discussion. Duration is campaign-bound rather than open-ended.',
        meta: 'Duration',
      },
      {
        no: '03',
        title: 'Administration handled by the platform',
        body: 'Syndication records, staged deployment, milestone verification, repayment calculation, distribution records and audit history are the platform’s work, not yours.',
        meta: 'Operations',
      },
      {
        no: '04',
        title: 'Your framework, not ours',
        body: 'Underwriting criteria, eligibility gating and disclosure requirements are configurable, so the workflow can be shaped to your licence conditions and credit policy.',
        meta: 'Control',
      },
    ],
    specificsTitle: 'Operational expectations',
    specifics: [
      {
        title: 'Credit policy integration',
        body: 'Your criteria are configured as platform settings so campaigns are screened against them before they reach you.',
      },
      {
        title: 'Verification and KYC',
        body: 'Identity and eligibility checks run through your approved provider, or through the platform’s provider against your standards.',
      },
      {
        title: 'Reporting cadence',
        body: 'Position, deployment and settlement reporting at whatever frequency your supervision requires.',
      },
      {
        title: 'Audit access',
        body: 'Append-only audit history on every financial action, exportable for your own records and examinations.',
      },
    ],
    requirements: [
      { label: 'Qualification', value: 'Active lending licence in operating states' },
      { label: 'Documents', value: 'Licence, credit policy, compliance pack' },
      { label: 'First step', value: 'Institutional review call' },
      { label: 'Timeline', value: 'Response in 5 business days' },
    ],
    expectations: [
      'A compliance-led conversation before any commercial discussion.',
      'Documentation exchanged under NDA.',
      'Nothing represented as authorised pending counsel review.',
    ],
    formTitle: 'Institutional enquiry',
    formNote:
      'Licence details and policy documents can be attached, and are visible to administrators only.',
    cta: ['Supply capital inside', 'your own framework.'],
  },
  {
    slug: 'marketing-partner',
    layout: 'operational',
    headline: ['Run the spend', 'you helped', 'finance.'],
    lede: 'Crowdfunding agencies and media buyers whose campaigns stall on cash timing rather than on performance.',
    stats: [
      { value: 'Portfolio', label: 'Verifiable campaign work' },
      { value: 'Per engagement', label: 'Commercials negotiated', gold: true },
      { value: '5 days', label: 'First response' },
      { value: 'Direct', label: 'Campaign referrals' },
    ],
    opening:
      'You know which campaigns would convert if the budget held. The gap is almost never the strategy — it is that the creator cannot pay for the spend until the campaign is over.',
    value: [
      {
        no: '01',
        title: 'Budgets that survive the closing week',
        body: 'Financed spend means your plan runs to its end rather than being cut on day twelve. The campaigns you work on finish at the level you scoped them.',
        meta: 'The problem',
      },
      {
        no: '02',
        title: 'Campaign acquisition through the platform',
        body: 'Creators arriving for financing need marketing execution. Approved marketing partners are the ones they are pointed at.',
        meta: 'Pipeline',
      },
      {
        no: '03',
        title: 'Spend released against your milestones',
        body: 'Tranches are structured around the plan you wrote: retainer on approval, acquisition at a pledge threshold, closing-week budget last.',
        meta: 'Deployment',
      },
      {
        no: '04',
        title: 'Evidence that makes the next one easier',
        body: 'Performance against plan is tracked on the platform, which becomes the case for the next campaign you take through it.',
        meta: 'Track record',
      },
    ],
    specificsTitle: 'How the collaboration runs',
    specifics: [
      {
        title: 'Referral into financing',
        body: 'You bring a campaign that needs capital; it enters review with your marketing plan already attached.',
      },
      {
        title: 'Plan as the deployment schedule',
        body: 'Your channel plan and budget phasing become the tranche structure, so releases match the media calendar.',
      },
      {
        title: 'Invoicing against tranches',
        body: 'Agency invoices are recorded against the tranche that funds them, visible to the creator and the administrator.',
      },
      {
        title: 'Commercial arrangement',
        body: 'Referral and partnership terms are negotiated individually and are not published.',
      },
    ],
    requirements: [
      { label: 'Qualification', value: 'Verifiable crowdfunding campaign portfolio' },
      { label: 'Documents', value: 'Case studies and rate card' },
      { label: 'First step', value: 'Capability review' },
      { label: 'Timeline', value: 'Response in 5 business days' },
    ],
    expectations: [
      'A capability review before any referral flows either way.',
      'Commercials agreed in writing, per engagement.',
      'No exclusivity implied by an approved listing.',
    ],
    formTitle: 'Agency application',
    formNote: 'Attach case studies or a capability deck — it shortens the review considerably.',
    cta: ['Finish the campaigns', 'you start.'],
  },
  {
    slug: 'strategic-corporate-partner',
    layout: 'operational',
    headline: ['Support the', 'ecosystem', 'commercially.'],
    lede: 'Established companies with a commercial interest in crowdfunding creators reaching market successfully.',
    stats: [
      { value: 'Executive', label: 'Sponsor required' },
      { value: 'Negotiated', label: 'Collaboration model', gold: true },
      { value: '5 days', label: 'First response' },
      { value: 'Bespoke', label: 'Every arrangement' },
    ],
    opening:
      'Crowdfunding creators are early customers, early suppliers and early distribution partners. Supporting the capital layer beneath them is a commercial position, not sponsorship.',
    value: [
      {
        no: '01',
        title: 'Access to campaigns at formation',
        body: 'Creators financing a campaign are making manufacturing, fulfilment, payment and distribution decisions at the same moment. That is when a commercial relationship is cheapest to start.',
        meta: 'Timing',
      },
      {
        no: '02',
        title: 'Category presence without acquisition spend',
        body: 'A standing relationship with the financing layer puts you in front of a category of businesses that are difficult and expensive to reach individually.',
        meta: 'Reach',
      },
      {
        no: '03',
        title: 'Co-designed collaboration',
        body: 'Supply arrangements, preferential terms for financed campaigns, co-marketing or capital participation — the model is built around what you actually want.',
        meta: 'Flexibility',
      },
      {
        no: '04',
        title: 'No implied endorsement',
        body: 'A partnership is a commercial arrangement. Neither side represents the other as approved, authorised or guaranteed.',
        meta: 'Boundaries',
      },
    ],
    specificsTitle: 'Collaboration models',
    specifics: [
      {
        title: 'Supply and fulfilment',
        body: 'Preferential terms for financed campaigns in manufacturing, logistics or fulfilment, routed through the platform.',
      },
      {
        title: 'Co-marketing',
        body: 'Joint presence to the creator network, with the commercial basis agreed in advance.',
      },
      {
        title: 'Capital participation',
        body: 'Corporate capital deployed into campaign financing, administered like any other participation.',
      },
      {
        title: 'Category programme',
        body: 'A standing arrangement for campaigns in a category you serve, with its own criteria and terms.',
      },
    ],
    requirements: [
      { label: 'Qualification', value: 'Named executive sponsor and commercial fit' },
      { label: 'Documents', value: 'Partnership brief' },
      { label: 'First step', value: 'Introductory meeting' },
      { label: 'Timeline', value: 'Response in 5 business days' },
    ],
    expectations: [
      'A named sponsor on your side who owns the relationship.',
      'A meeting before any documentation.',
      'Terms negotiated individually and not published.',
    ],
    formTitle: 'Corporate enquiry',
    formNote: 'Tell us the commercial outcome you want; the structure follows from it.',
    cta: ['Reach creators', 'at formation.'],
  },
  {
    slug: 'technology-partner',
    layout: 'technical',
    headline: ['Supply the', 'infrastructure', 'underneath.'],
    lede: 'Payments, identity verification, analytics and financial infrastructure providers whose services the platform genuinely needs.',
    stats: [
      { value: 'Production', label: 'Grade integrations only' },
      { value: '6 areas', label: 'Open integration points', gold: true },
      { value: '5 days', label: 'First response' },
      { value: 'Documented', label: 'Contracts already written' },
    ],
    opening:
      'The frontend is built with integration-ready states throughout, and the backend contracts are documented. What is missing is the providers behind them — deliberately, rather than by accident.',
    value: [
      {
        no: '01',
        title: 'Named gaps, not speculative ones',
        body: 'Payments, KYC and eligibility, e-signature, notifications, document storage and statement generation are all specified and unbuilt. You are filling a documented contract, not proposing one.',
        meta: 'The gaps',
      },
      {
        no: '02',
        title: 'Financial-grade requirements from the start',
        body: 'Auditability, attributable actions, versioned documents and separation of capital states are architectural requirements here, not features to retrofit later.',
        meta: 'Standards',
      },
      {
        no: '03',
        title: 'A reference implementation',
        body: 'A crowdfunding finance marketplace is a demanding, visible use case for payments and verification infrastructure, and a credible reference for the category.',
        meta: 'Visibility',
      },
      {
        no: '04',
        title: 'No integration claimed before it exists',
        body: 'The platform never represents a provider relationship that is not live. Your name appears when the integration does.',
        meta: 'Honesty',
      },
    ],
    specificsTitle: 'Open integration points',
    specifics: [
      {
        title: 'Payments and settlement',
        body: 'Capital calls, tranche disbursement, repayment collection, distribution payouts and the $500 blueprint service fee.',
      },
      {
        title: 'Identity and eligibility',
        body: 'KYC and AML for all accounts, plus investor eligibility verification gated to counsel-approved requirements.',
      },
      {
        title: 'E-signature',
        body: 'Participation agreements, financing agreements and partnership documentation.',
      },
      {
        title: 'Document infrastructure',
        body: 'Secure storage, virus scanning, versioning and release-gated access for investor-facing documents.',
      },
      {
        title: 'Analytics and reporting',
        body: 'Campaign performance, capital deployment, repayment performance and downloadable statements.',
      },
      {
        title: 'Notifications',
        body: 'Transactional email and in-app delivery for application status, capital calls and distributions.',
      },
    ],
    requirements: [
      { label: 'Qualification', value: 'Production-grade, documented integration' },
      { label: 'Documents', value: 'API documentation and security posture' },
      { label: 'First step', value: 'Technical scoping call' },
      { label: 'Timeline', value: 'Response in 5 business days' },
    ],
    expectations: [
      'A technical scoping conversation before commercials.',
      'Security and compliance documentation reviewed early.',
      'Sandbox access for an integration trial.',
    ],
    formTitle: 'Technology partner enquiry',
    formNote: 'Point us at your documentation; we will come to the call having read it.',
    cta: ['Fill a documented', 'gap, not a guess.'],
  },
  {
    slug: 'campaign-financing',
    layout: 'creator',
    headline: ['Finance the', 'window', 'you are in.'],
    lede: 'The creator track: apply for marketing capital against a live or imminent crowdfunding campaign.',
    stats: [
      { value: '$100,000', label: 'Discussed advance ceiling' },
      { value: '3 tranches', label: 'Typical release structure', gold: true },
      { value: '5 days', label: 'Review target' },
      { value: '$500', label: 'Optional blueprint' },
    ],
    opening:
      'This is the track most creators need. It is the same financing application that lives in the creator portal, presented here for people arriving from the partnership index.',
    value: [
      {
        no: '01',
        title: 'Capital for marketing, specifically',
        body: 'Paid acquisition, agency and creative, influencer and PR — the spend that moves pledge velocity during the campaign, not general working capital.',
        meta: 'Use of funds',
      },
      {
        no: '02',
        title: 'Assessed on the campaign',
        body: 'Pledge performance, audience, reward economics and the marketing plan. The arrangement is campaign-specific rather than a personal loan.',
        meta: 'Assessment',
      },
      {
        no: '03',
        title: 'Released against milestones',
        body: 'Capital arrives in tranches tied to approved conditions, so money moves when the campaign reaches the point that justifies it.',
        meta: 'Deployment',
      },
      {
        no: '04',
        title: 'Obligations visible throughout',
        body: 'Capital released, principal outstanding and earnings owed appear as separate figures from the first day to settlement.',
        meta: 'Transparency',
      },
    ],
    specificsTitle: 'What the application needs',
    specifics: [
      {
        title: 'Campaign record',
        body: 'Kickstarter link, category, goal, pledges to date, launch and close dates, rewards and product detail.',
      },
      {
        title: 'Marketing plan',
        body: 'Objectives, channels, target audience, proposed budget and the milestones you expect the spend to produce.',
      },
      {
        title: 'Capital request',
        body: 'The amount sought and a breakdown of exactly what it buys, line by line.',
      },
      {
        title: 'Financial documentation',
        body: 'Campaign economics, reward costs and any supporting material — optionally the Shark Ready blueprint.',
      },
    ],
    requirements: [
      { label: 'Qualification', value: 'Live campaign, or launching within 30 days' },
      { label: 'Documents', value: 'Marketing plan and financial summary' },
      { label: 'First step', value: 'Create a creator account' },
      { label: 'Timeline', value: 'Review target of 5 business days' },
    ],
    expectations: [
      'Documentation complete before review begins.',
      'Terms proposed per campaign, never offered as standard.',
      'Financing carries real risk; read the agreement before signing.',
    ],
    formTitle: 'Financing enquiry',
    formNote:
      'The full application lives in the creator portal — this routes you there with your details attached.',
    cta: ['Spend when it counts,', 'not when it clears.'],
  },
  {
    slug: 'creator-network',
    layout: 'creator',
    headline: ['Join the', 'creator', 'network.'],
    lede: 'A standing network of crowdfunding creators, open to register whether or not you need financing today.',
    stats: [
      { value: 'Open', label: 'No qualification' },
      { value: 'Free', label: 'To register', gold: true },
      { value: 'Immediate', label: 'Access' },
      { value: 'None', label: 'Obligation' },
    ],
    opening:
      'Not every creator needs capital this month. The network exists so that when you do, the campaign record, the documentation and the relationship already exist.',
    value: [
      {
        no: '01',
        title: 'Be ready before you need to be',
        body: 'Build the campaign record and documentation set in advance. When the window arrives, the application is a submission rather than a scramble.',
        meta: 'Readiness',
      },
      {
        no: '02',
        title: 'Access to platform services',
        body: 'The Shark Ready blueprint, document center and marketing plan tooling are available to network members whether or not a financing application is open.',
        meta: 'Services',
      },
      {
        no: '03',
        title: 'Visibility to the marketplace',
        body: 'Registered campaigns can be listed publicly once reviewed, which is how investors and marketing partners find them.',
        meta: 'Discovery',
      },
      {
        no: '04',
        title: 'No obligation either way',
        body: 'Registering is not an application and commits you to nothing. You can list a campaign without ever requesting capital.',
        meta: 'Terms',
      },
    ],
    specificsTitle: 'What membership includes',
    specifics: [
      {
        title: 'Creator account',
        body: 'The full creator portal: campaigns, applications, documents and funding tracking.',
      },
      {
        title: 'Campaign listing',
        body: 'Public presence on the marketplace once your campaign passes administrative review.',
      },
      {
        title: 'Service access',
        body: 'The $500 Shark Ready blueprint and other creator services, at your option.',
      },
      {
        title: 'Partner introductions',
        body: 'Routing to approved marketing partners when a campaign needs execution rather than capital.',
      },
    ],
    requirements: [
      { label: 'Qualification', value: 'Open registration' },
      { label: 'Documents', value: 'None to join' },
      { label: 'First step', value: 'Register' },
      { label: 'Timeline', value: 'Immediate' },
    ],
    expectations: [
      'Identity verification before any financing application.',
      'Campaign listings require administrative review.',
      'Membership implies no financing commitment by either side.',
    ],
    formTitle: 'Network registration',
    formNote: 'Short by design. The campaign detail comes later, in the portal.',
    cta: ['Be ready before', 'the window opens.'],
  },
  {
    slug: 'advisory-board',
    layout: 'meeting',
    headline: ['Tell us what', 'we are', 'getting wrong.'],
    lede: 'Operators in crowdfunding, lending, compliance and marketing, contributing judgement rather than capital.',
    stats: [
      { value: 'Senior', label: 'Sector experience' },
      { value: '4 areas', label: 'Expertise sought', gold: true },
      { value: 'Quarterly', label: 'Expected cadence' },
      { value: 'Negotiated', label: 'Arrangement' },
    ],
    opening:
      'A platform at formation makes its worst decisions confidently. Advisors exist to interrupt that — particularly on regulation, credit and crowdfunding mechanics.',
    value: [
      {
        no: '01',
        title: 'Crowdfunding operators',
        body: 'People who have run campaigns at scale and know where pledge velocity actually comes from, what fulfilment costs, and how campaigns fail.',
        meta: 'Expertise sought',
      },
      {
        no: '02',
        title: 'Lending and credit',
        body: 'Underwriting short-duration, collections-dependent advances; structuring facilities; and knowing which risks are priceable and which are not.',
        meta: 'Expertise sought',
      },
      {
        no: '03',
        title: 'Securities and regulatory',
        body: 'Securities, broker-dealer, funding-portal and money-transmission questions are open. Experience navigating them is the most valuable input available to us.',
        meta: 'Expertise sought',
      },
      {
        no: '04',
        title: 'Marketplace growth',
        body: 'Two-sided marketplace dynamics: which side to build first, how to price, and how to avoid the liquidity trap that kills most of them.',
        meta: 'Expertise sought',
      },
    ],
    specificsTitle: 'What the role involves',
    specifics: [
      {
        title: 'Cadence',
        body: 'A quarterly session, plus availability for specific questions as they arise.',
      },
      {
        title: 'Scope',
        body: 'Strategic guidance and sector knowledge. Advisors are not officers and hold no operational authority.',
      },
      {
        title: 'Arrangement',
        body: 'Compensation, equity or an honorary basis — agreed individually and documented.',
      },
      {
        title: 'Public association',
        body: 'Whether you are named publicly is your decision, made in writing before anything is published.',
      },
    ],
    requirements: [
      { label: 'Qualification', value: 'Senior experience in a sought area' },
      { label: 'Documents', value: 'Biography or profile' },
      { label: 'First step', value: 'Introductory meeting' },
      { label: 'Timeline', value: 'Response in 5 business days' },
    ],
    expectations: [
      'A conversation first; arrangements discussed only if there is a fit.',
      'No public association without your written agreement.',
      'Honest input, including when it contradicts the current plan.',
    ],
    formTitle: 'Expression of interest',
    formNote: 'Tell us which area you would challenge us on, and we will come prepared.',
    cta: ['Interrupt our', 'confident mistakes.'],
  },
  {
    slug: 'white-label-partner',
    layout: 'technical',
    headline: ['Run this model', 'under your', 'own brand.'],
    lede: 'License the infrastructure — review, syndication, deployment and settlement — and operate it as your own platform.',
    stats: [
      { value: 'Full stack', label: 'Platform licensed' },
      { value: 'Your brand', label: 'End to end', gold: true },
      { value: 'Negotiated', label: 'Commercial structure' },
      { value: 'Case-led', label: 'Qualification' },
    ],
    opening:
      'The hard part of this model is not the website. It is the administration: syndication records, staged deployment, repayment calculation, distribution records and audit history that survive scrutiny.',
    value: [
      {
        no: '01',
        title: 'The administration, not just the interface',
        body: 'Campaign review workflow, per-investor syndication records, milestone-gated deployment, settlement ordering and append-only audit history — the parts that take longest to build correctly.',
        meta: 'What you get',
      },
      {
        no: '02',
        title: 'Your brand throughout',
        body: 'Design tokens, typography, logo and domain are yours. The design system is token-driven, so rebranding is configuration rather than a rebuild.',
        meta: 'Branding',
      },
      {
        no: '03',
        title: 'Your terms, your rules',
        body: 'Advance limits, return bands, deployment triggers, settlement cycles and eligibility gating are all administrator-configurable, per your agreements and your jurisdiction.',
        meta: 'Configuration',
      },
      {
        no: '04',
        title: 'Your regulatory position',
        body: 'You operate under your own licensing and counsel-approved requirements. The platform does not carry a regulatory status across to you.',
        meta: 'Compliance',
      },
    ],
    specificsTitle: 'Technology and integration',
    specifics: [
      {
        title: 'Token-driven design system',
        body: 'Colour, typography, spacing, radius and elevation are tokens. A rebrand is a token set, not a redesign.',
      },
      {
        title: 'Configurable financial terms',
        body: 'Every limit, band, trigger and cycle is an administrator setting with audit history.',
      },
      {
        title: 'Provider choice',
        body: 'Payments, KYC, e-signature and document storage integrate to your providers, not ours.',
      },
      {
        title: 'Data ownership',
        body: 'Your campaigns, investors, documents and records are yours, with export arrangements set out in the agreement.',
      },
    ],
    requirements: [
      { label: 'Qualification', value: 'Volume and operating model review' },
      { label: 'Documents', value: 'Business case and operating plan' },
      { label: 'First step', value: 'Commercial discussion' },
      { label: 'Timeline', value: 'Response in 5 business days' },
    ],
    expectations: [
      'A business case showing volume and operating capability.',
      'Your own regulatory position, independently established.',
      'Commercial structure negotiated individually.',
    ],
    formTitle: 'White-label enquiry',
    formNote: 'Volume, jurisdiction and the model you intend to run are the useful first facts.',
    cta: ['License the', 'hard part.'],
  },
  {
    slug: 'partnership-meeting',
    layout: 'meeting',
    headline: ['Skip the form.', 'Book the', 'conversation.'],
    lede: 'For when none of the nine tracks fits cleanly, or when a conversation will settle in twenty minutes what a form would take two weeks to establish.',
    stats: [
      { value: '30 min', label: 'Standard session' },
      { value: 'Video', label: 'Or phone', gold: true },
      { value: '2 days', label: 'To confirm a time' },
      { value: 'None', label: 'Preparation needed' },
    ],
    opening:
      'Not every useful conversation starts with a category. If you can see a reason to talk, that is reason enough to book a time.',
    value: [
      {
        no: '01',
        title: 'No track required',
        body: 'You do not have to decide whether you are an investor, a partner or a supplier before speaking to us. Say what you have in mind and we will work out the shape afterwards.',
        meta: 'Who it is for',
      },
      {
        no: '02',
        title: 'Thirty minutes, properly used',
        body: 'Tell us the topic when you book and the right person is in the room, having read whatever you sent.',
        meta: 'Format',
      },
      {
        no: '03',
        title: 'Nothing signed, nothing implied',
        body: 'A meeting is a meeting. No offer is made, no agreement exists, and no obligation arises on either side.',
        meta: 'Status',
      },
      {
        no: '04',
        title: 'A real answer, including no',
        body: 'If there is no fit, you will be told in the meeting rather than left in a pipeline.',
        meta: 'Outcome',
      },
    ],
    specificsTitle: 'What to expect',
    specifics: [
      {
        title: 'Before',
        body: 'A confirmation with the attendee, the agenda you set and any materials you asked us to read.',
      },
      {
        title: 'During',
        body: 'Thirty minutes on your topic. Detailed commercial or financial materials move under NDA afterwards, not during.',
      },
      {
        title: 'After',
        body: 'A written summary of what was discussed and what either side agreed to do next.',
      },
      {
        title: 'If there is a fit',
        body: 'You are routed into whichever of the nine tracks matches, with the conversation already on record.',
      },
    ],
    requirements: [
      { label: 'Qualification', value: 'None — request a time' },
      { label: 'Documents', value: 'Optional' },
      { label: 'First step', value: 'Request a time' },
      { label: 'Timeline', value: 'Confirmed within 2 business days' },
    ],
    expectations: [
      'A stated topic, so the right person attends.',
      'No commitment on either side.',
      'A written summary afterwards.',
    ],
    formTitle: 'Request a meeting',
    formNote: 'Give us two or three windows that work and we will confirm one.',
    cta: ['Twenty minutes beats', 'two weeks of email.'],
  },
];

export function getTrackDetail(
  slug: string,
): { track: PartnershipTrack; detail: TrackDetail } | null {
  const detail = trackDetails.find((d) => d.slug === slug);
  const track = partnershipTracks.find((t) => t.slug === slug);
  if (!detail || !track) return null;
  return { track, detail };
}

export function adjacentTracks(slug: string) {
  const i = partnershipTracks.findIndex((t) => t.slug === slug);
  const last = partnershipTracks.length - 1;
  return {
    prev: i > 0 ? partnershipTracks[i - 1] : partnershipTracks[last],
    next: i < last ? partnershipTracks[i + 1] : partnershipTracks[0],
  };
}
