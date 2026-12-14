# Outstanding backend integrations and open business decisions

Everything in `src/data/` is illustrative design data. The frontend is built so
each dataset can be replaced by a real source without touching the components.

## 1. Backend contracts the frontend expects

### Campaigns — `src/data/campaigns.ts`
`GET /campaigns`, `GET /campaigns/:slug`

| Field | Notes |
| --- | --- |
| `slug`, `name`, `category`, `status` | status drives the badge tone |
| `pledged`, `goal` | integers in whole dollars; the UI formats |
| `capitalRequested` | `null` while in review — the UI shows "Pending review" |
| `committed`, `deployed` | must stay separate values, never a sum |
| `investorCount`, `daysToClose`, `closesLabel` | |
| `kickstarterUrl` | external destination |
| `spend[]` | allocation of the requested capital |
| `documents[]` | name + `Uploaded | In review | Missing`; access gated by verification |

Needed: campaign media storage (the UI uses `PictureSlot` as a 1:1 placeholder),
and a Kickstarter data source if pledge figures are to be live rather than
creator-reported.

### Funding, syndication and settlement — `src/data/platform.ts`
`GET /campaigns/:slug/syndicate`, `GET /campaigns/:slug/tranches`

- Per-investor records: contribution, participation %, commitment date.
- Tranches: condition, status (`Released | Held`), amount, release date, who released it.
- Settlement order: proceeds → principal → earnings → fees → creator balance. The order must be **data**, not code — it varies by agreement.

### Creator portal — `src/data/creator.ts`
Application state machine, funding activity ledger (with references),
document versioning, and the task list. Documents need secure storage, virus
scanning, versioning, and an approval step before investor release.

### Investor portal — `src/data/investor.ts`
Positions, capital calls, repayments and distributions as separate transaction
kinds. Statements must be generated server-side. Verification status and the
re-verification date come from the KYC/eligibility provider.

### Admin — `src/data/admin.ts`
Review queues with decision endpoints (approve / decline / request information)
plus internal notes; platform settings with change history; an append-only audit
log. Every financial action must be attributable to an actor.

### Partnerships — `src/data/partnerships.ts`
Application intake per track, document upload, qualification review, status
tracking and applicant correspondence.

## 2. Deliberately not built (no credentials, no provider)

- **Payments and settlement.** No processor is wired. The $500 blueprint fee, capital calls, repayments and distributions are all UI states awaiting a provider.
- **Identity and eligibility verification.** Status is displayed; no KYC/AML provider is connected.
- **Authentication and roles.** Portals render as the signed-in role; there is no auth layer, session or permission enforcement yet. **Nothing in this codebase should be treated as an access control.**
- **E-signature** for participation agreements.
- **Notifications** (email/in-app delivery).
- **Shark Ready / Rabbit Capital.** Modelled as a manual administrative workflow, as specified. No API exists.

## 3. Business decisions still open

These are surfaced in the product as configurable settings precisely because
they are not settled:

| Decision | Current state |
| --- | --- |
| Advance ceiling per campaign | $100,000 was a preliminary discussion figure |
| Investor earnings band | 3–20% earlier, 3–15% graduated in the latest blueprint |
| Deployment trigger | 20% of cumulative pledges is one illustration, not a rule |
| Target settlement cycle | ~45 days, subject to collections and contract terms |
| Repayment waterfall | Order and fee treatment vary per agreement |
| Fundraising target | $50M is a proposal, not a confirmed raise |
| Investor eligibility gating | Awaiting counsel; the gate exists in the UI but is not enabled |

## 4. Legal and regulatory

The business blueprint identifies securities, broker-dealer, funding-portal and
money-transmission questions requiring legal review. The platform is **not**
represented anywhere as authorised or compliant. Eligibility gating, disclosure
text and financial terms are all administrator-controlled so the final workflow
can follow counsel-approved requirements.

## 5. Assets to replace

- **Logo** — `src/components/brand/Logo.tsx` typesets the wordmark with the arrow-through-P device. Swap the inline SVG for the supplied asset; proportions are preserved.
- **Campaign photography** — every `PictureSlot` is a labelled 1:1 placeholder.
- **Placeholder copy** — `[CAMPAIGN NAME]`, `[CREATOR NAME]`, `[ORGANIZATION]`, `[CAMPAIGN STORY]` mark content that must come from real records.

## 6. Where each gap surfaces in the UI

Every gap above is stated on screen rather than faked. If a provider is added,
these are the places to replace:

| Gap | Screens that state it |
| --- | --- |
| Authentication, roles | `/signin`, `/register`, `/admin/users`, `/creator/settings` |
| Payments (incl. the $500 fee) | `/creator/shark-ready`, `/admin/shark-ready`, `/admin/settings` |
| Bank verification, payouts | `/creator/settings` (Payouts), `/investor/settings` (Funding) |
| Identity verification, eligibility | `/admin/investors`, `/investor/settings`, `/admin/settings` |
| E-signature | `/investor/commitments`, `/investor/documents` |
| Notification delivery | `/creator/notifications`, `/investor/notifications` |
| Document storage, scanning | `/creator/documents`, `/admin/documents` |
| Settlement execution | `/admin/repayments`, `/admin/distributions` |
| Kickstarter campaign data | `/creator/campaigns/new` (manual entry) |

`/admin/settings` → Integrations lists all nine in one table, each marked
"Not connected" or "Manual entry". `/admin/settings` → Financial controls is the
single place the seven open business decisions appear as editable defaults, with
the caveat attached to each.
