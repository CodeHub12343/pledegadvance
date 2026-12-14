# Backend

MongoDB Atlas + Mongoose, built into the existing Next.js app. No screen is
removed and no layout changes: each phase replaces a hard-coded import with a
database read that returns the **same shape the view already expects**.

## How it is put together

**Reads go through the server, not through HTTP.** Pages are server
components, so they call a function in `src/server/` directly. Fetching your
own API over the network during server rendering costs a round trip and an
extra serialization for nothing.

**Writes go through `/api`.** Forms, filters and anything interactive posts to
a route handler. Those are the parts the browser drives, so they need an HTTP
surface.

**`src/data/*` stays.** Those files are now the seed source. Keeping them means
the screens have something to fall back on and the design data stays readable.

### Layout

| Path | What lives there |
| --- | --- |
| `src/server/db.ts` | The single cached connection |
| `src/server/models/` | Mongoose schemas |
| `src/server/api.ts` | Response envelope, errors, validation, paging |
| `src/app/api/` | Route handlers |
| `scripts/seed.ts` | Loads `src/data/*` into Mongo |

### Every response has one shape

```json
{ "ok": true,  "data": { } }
{ "ok": false, "error": { "code": "invalid", "message": "…", "fields": { "email": "…" } } }
```

`fields` is keyed by form field name so a form can show messages inline
without parsing prose.

## Running it

```
npm run seed         # upserts; safe to re-run
npm run seed:fresh   # drops the seeded records first
```

`GET /api/health` reports whether the database is reachable.

## Phases

Each phase reads the screens it covers before any code is written, so the
database matches what the UI already shows.

| # | Phase | Screens |
| --- | --- | --- |
| 1 | **Foundation** ✅ | connection, models, seed, conventions, health |
| 2 | **Auth & accounts** ✅ | `/signin`, `/register`, route protection, the three settings screens |
| 3 | **Public marketplace** ✅ | `/`, `/campaigns`, `/campaigns/[slug]` |
| 4 | **Public content & forms** ✅ | `/partnerships`, `/partnerships/[slug]`, `/contact`, `/faq`, `/about`, `/how-it-works`, `/for-creators`, `/for-investors` |
| 5 | **Creator A** ✅ | overview, my campaigns, add campaign, marketing plans |
| 6 | **Creator B** ✅ | funding applications, funding activity, documents, Shark Ready, messages, notifications |
| 7 | **Investor A** ✅ | overview, opportunities, opportunity detail, express interest, syndication |
| 8 | **Investor B** ✅ | portfolio, commitments, deployment, distributions, transactions, documents, notifications |
| 9 | **Admin A** ✅ | users, investors, campaign review, applications, partnerships, Shark Ready |
| 10 | **Admin B** ✅ | funding, repayments, distributions, transactions, documents, reports, settings, audit |
| 11 | **Cross-cutting** ✅ | audit on every mutation, notification fan-out, final sweep |

## Phase 1 — what exists now

**Models.** `User` (role creator/investor/admin, bcrypt hash never selected by
default, verification state, suspendable), `Campaign` (mirrors the `Campaign`
type field for field, plus `owner` and an `illustrative` flag), `AuditLog`
(append-only, `ref`/`actor`/`action` as the admin table renders them, with
before/after), `PlatformSetting` (one document per term, `approved: false`
while a commercial decision is open — that flag is what makes the UI caveat it).

**Seeded.** 3 users, 6 campaigns, 7 platform settings (none approved), 4 audit
entries.

**Demo sign-ins** live on `demo.invalid` and their passwords are generated per
run — see "Demo accounts and credentials" at the end of this file.

## Phase 2 — what exists now

NextAuth with a credentials provider and a 30-day JWT session, matching the
"keep me signed in for 30 days" the sign-in screen offers.

**Sign-in** compares a bcrypt hash even when no account matches, so a missing
account and a wrong password take the same time and cannot be told apart by
timing. `active: false` suspends sign-in without deleting anything.

**Roles.** `creator`, `investor`, `partner`, `admin` — the first three are the
account types `/register` offers. `middleware.ts` guards `/creator`,
`/investor` and `/admin`: no session sends you to sign-in with a `callbackUrl`;
the wrong role sends you back with `?denied=`, which the screen explains rather
than claiming your password was wrong. Each portal is open to its own role
only, administrators included.

**The portal reads the session once.** Twenty-five screens pass a placeholder
`accountName`; `PortalShell` prefers the signed-in account over it, so the
masthead and the sign-out row are right everywhere from one change. The
placeholders remain as the signed-out fallback.

| Endpoint | Does |
| --- | --- |
| `POST /api/auth/register` | Creates an account, `verification: 'unverified'` |
| `GET/PATCH /api/account/profile` | Reads and saves the profile fields |
| `POST /api/account/password` | Changes the password, checking the current one |
| `/api/auth/[...nextauth]` | Sign-in, sign-out, session, CSRF |

Password rules match the hint already under the field: at least 12 characters,
with a number and a symbol. Registering does **not** grant verification —
identity verification stays a separate step, as every screen says.

### Still interface-only after Phase 2

Named here so nothing reads as working that is not: the second-factor check,
the device/session list on the security tab, password reset by email, and the
email-verification message the success card promises.

## Phase 3 — what exists now

`src/server/campaigns.ts` returns the plain `Campaign` shape the views already
take, so a page swaps a static import for a database read and the view does not
change. Mongo's `_id` and timestamps are dropped — they are not serializable
across the server/client boundary and no screen wants them.

**The views now take props, with the design data as the default.** `HomeView`
and `CampaignsView` accept `campaigns` and `stats`; the page passes what it
read. Nothing else had to change, and the views still render standalone.

**Prerendered, not dynamic.** `/`, `/campaigns` and every `/campaigns/[slug]`
are built as static pages with `revalidate = 60`; `generateStaticParams` reads
the slugs from the database at build time. A marketplace index served to a
visitor who has not signed in should be a static file.

| Endpoint | Does |
| --- | --- |
| `GET /api/campaigns` | Filter, search, sort and page — the same rules the listing uses |
| `GET /api/campaigns/:slug` | One campaign, 404 when there is none |

### The marketplace figures changed, on purpose

They were hard-coded: 24 live, 9 syndicating, $2.1M sought, $1.28M committed.
They are now counted from the database — **5 live, 3 syndicating, $325K sought,
$249K committed** — because the one thing a figure above a list has to be is a
description of the list beneath it. They rise as campaigns are added. The
homepage ticker also names the featured campaign from the record rather than
from a hard-coded string.

`live` counts Syndication open, Funded and Repaying. A campaign In review is
not live, and it releases no documentation — which the detail page already says.

## Phase 4 — what exists now

Two public forms became real records, and four screens were found to need no
backend at all.

| Endpoint | Does |
| --- | --- |
| `POST /api/contact` | Files an enquiry, returns its reference |
| `POST /api/partnerships/applications` | Files a track application or meeting request |

**References are atomic.** `Counter` holds one document per prefix and `$inc`
hands out the next number inside `findOneAndUpdate` — counting the records and
adding one would give two simultaneous submissions the same reference. The
sender is told theirs (MSG-2041, PA-3307) so a follow-up can quote it.

**The response window comes from the data, not the copy.** Partnership and
investor enquiries say five business days, everything else two; a meeting
request says two, an application five. Those are the windows the screens
already promised, now decided in one place.

**One table for five form shapes.** The track pages ask different questions by
layout — indicative capacity, documentation URL, preferred dates. Core fields
are columns; the rest is filed under `details` as submitted, rather than
columns that are null for four layouts out of five.

**The track is checked, never trusted.** The select lets you switch track
before submitting, so the server confirms the slug is one of the ten and that
it has a form, and records the track's number and name as filed — a later edit
to a track's copy must not rewrite an application made under the old wording.

**Public forms are rate limited** to five submissions per address per ten
minutes. In memory, so it resets on restart and does not span instances: a
brake on casual repeat submissions, not protection against a determined flood.
Anything stronger belongs at the edge.

### What needed no backend, and why

`/faq`, `/about`, `/how-it-works` and the `/partnerships` index are editorial.
Nothing on them is submitted, personalised or changed by an administrator, so
they stay content files and render as static pages.

**The ten tracks stay content too.** Each has a hand-written page — headline,
value rows, specifics, requirements, a bespoke form. Putting them in a table
would imply an eleventh could be added from an admin screen, which it could
not. Applications reference the track by slug and the server validates against
that list.

### Still interface-only after Phase 4

The attachment dropzone on `/contact` — file upload arrives with investment
documents in Phase 6. No email is sent yet; the confirmation both forms promise
is the on-screen reference.

## Phase 5 — what exists now

| Endpoint | Does |
| --- | --- |
| `GET/POST /api/creator/campaigns` | Lists the creator's own records; files a draft or a submission |
| `GET/PATCH /api/creator/campaigns/:slug` | Reads and edits one, while it is still editable |
| `GET/POST /api/creator/marketing-plans` | Reads the current plan; saves the next version |

**A draft belongs to its creator alone.** `Campaign.draft` keeps it out of
every public read — the listing, the detail page, `generateStaticParams` and
the marketplace figures all carry the same filter — and only the owner can
read or change one.

**Figures lock when review ends.** A creator edits a draft or a campaign still
in review. Once it is past review its numbers are the basis of commitments
investors have already made, so the endpoint returns a 409 that says to ask an
administrator rather than letting the record move under them.

**Plans are versioned, never overwritten.** A tranche is released against the
plan that was current when the administrator decided, so editing one in place
would rewrite the basis of a decision already taken. Each save supersedes the
previous version and keeps it readable.

**The wizard keeps what you typed.** Each step replaces the previous one, so
its inputs unmount and their values would be gone by step five. A draft object
collects them as you go and every field reads back from it — which is what
makes Back show your work and what Save draft sends.

**The review step reports the draft** rather than asserting completeness. The
three data sections are checked against what has been filled in; media, the
marketing plan and the financial summary say plainly that they are uploaded
later, because upload is not built yet.

**Money is parsed, not demanded.** `$85,000`, `85000` and `85,000` all mean the
same number, so the form takes whichever the creator types.

### A bug this phase found in Phase 1–4 code

`parseBody` typed its schema as `ZodSchema<T>`, which ties a schema's input
type to its output. Every field with `transform` or `default` was inferring as
its input type — so `.default('')` fields looked optional to TypeScript and a
parsed number looked like `string | number`. The signature now takes input and
output separately, which corrected the contact, registration and partnership
endpoints too.

### Worth knowing when developing

Mongoose caches a compiled model on the connection, and the connection is
cached across hot reloads on purpose. **Add a field to a schema and the dev
server must be restarted**, or writes to the new field are silently dropped —
no error, the value simply never arrives. This cost a confusing fifteen minutes
in this phase.

## Phase 6 — what exists now

| Endpoint | Does |
| --- | --- |
| `GET/POST /api/creator/applications` | Lists a creator's funding applications; files one |
| `POST /api/creator/applications/:ref/reply` | Adds the creator's reply to the review thread |
| `GET/POST /api/creator/documents` | Lists uploaded versions; uploads a new one (multipart) |
| `GET /api/documents/:id/file` | Serves a stored file to whoever is entitled to it |
| `GET/POST /api/creator/blueprint` | Reads and records Shark Ready requests |
| `GET/PATCH /api/messages`, `POST /api/messages/reply` | Inbox, read state, replies |
| `GET/PATCH /api/notifications` | Notifications and read state |
| `GET /api/inbox/counts` | The sidebar badges, one request for the whole shell |

**Uploaded files are not public.** They are written to `storage/documents/`,
outside `public/`, because a confidential document under `public/` is served
to anyone who guesses its name. Every read goes through a route that asks who
is requesting it: the owner and an administrator may read any version, an
investor only a Released one. Verified: signed out → 401, an investor asking
for an In-review document → 403, `/storage/documents/` → 404.

**The stored name is generated, never the uploaded one.** A filename from
outside is attacker-controlled and can carry path separators, so each file is
saved as a UUID and the original name is kept only as metadata, re-attached as
a `Content-Disposition` filename on the way out. Files are served as
`attachment`, so a PDF cannot run script in the app's own origin.

**Type and size are enforced on the server**, not only in the picker: 25 MB,
and the formats the dialog advertises. Verified with a 26 MB file and an
`.exe`, both refused with a message on the field.

**Uploading releases nothing.** A new upload is a new version at `In review`;
the investor-facing copy changes only when an administrator approves it, which
is what the dialog has always said.

**Four states of one application, never summed.** Requested, approved,
released and held each have their own figure. The metric rail used to read
"$85,000 · Approved in full" beside a $52,000 approval — it now reads the
record, and the seed deliberately approves below the request so nothing in
this application assumes the two are equal.

**Payment stays with the provider.** A blueprint request is recorded as
`Awaiting payment`; the platform never claims to have collected it, and only
an administrator can confirm it. There is no provider integration, which the
screen already said.

**Thread recipients come from the thread.** A reply endpoint that accepted a
recipient would let any signed-in account message any other, so the recipient
is read from the conversation and the sender must already be in it.

### Two bugs found while verifying

The activity table was ordered by the position of rows in the stored array
rather than by their dates, so an event appended out of order appeared out of
order. The thread and the event log are both sorted by date now, and rows from
several applications merge in date order.

A second submit while the first was in flight could land its response after the
later one and resurrect an error the successful reply had cleared. Both reply
forms now refuse to start while one is pending.

### Still interface-only, and said so on screen

The attachment dropzone on `/contact`, email delivery (no notification is
emailed), and the second-factor and device list on the security tab.

## Phase 7 — what exists now

| Endpoint | Does |
| --- | --- |
| `GET/POST /api/investor/interest` | Lists this investor's indications; records one |
| `GET /api/investor/syndicates` | Every syndicate, with this investor's own position |

**Syndicate figures are counted, never stored.** A saved "committed" total can
drift from the commitments it summarises, so every figure on these screens is
summed from the commitments themselves. The seed then writes each campaign's
own `committed`, `deployed` and `investorCount` back from the same sum, so the
public listing, the creator's screens and the investor's screens cannot
disagree about one syndicate. Verified for all six campaigns: every figure
agrees with the commitments behind it.

**Interest is not a commitment.** An indication records what an investor is
willing to consider so an administrator can allocate. The risk acknowledgement
is required by the server, not only by the dialog — a request without it is
refused — and it is stored with its time, so the record carries the evidence.

**Verification is enforced where it matters.** An unverified account is refused
with a 403, rather than merely having the button hidden. Verified with a
freshly registered account.

**Co-participants are pseudonymous.** A syndicate's other members appear as
Investor A, B, C — never by name or email — and only to someone who holds a
position in that syndicate. An investor in no syndicate now sees an empty
state rather than the design's example participants.

**Four capital states, still never summed.** Committed, deployed, principal
repaid and investor earnings are each counted from the commitments, and only
signed positions count as capital: a pending decision is not committed money.

### Four things found by wiring real data in

- The portfolio widget asserted "Verification · Current · Re-verify by 14 Mar
  2027" in markup. For an unverified account that was simply false; it reads
  the record now.
- The documentation table fell back to four example documents when a campaign
  had none, so a campaign with no filings appeared to have four. An empty list
  is now an answer: "nothing is available to read, and nothing is withheld".
- Called capital in the participation table was `commitment × 0.6`. It is the
  recorded deployed figure now, and the rows sum exactly to the stated total.
- A second Express-interest button in the aside stayed enabled after interest
  was recorded, so it opened a dialog that could only 409.

### A session held longer than it should have

`getSessionUser` trusted the token. A session lasts thirty days, so an account
suspended, deleted or re-roled after sign-in kept its access until the token
expired — the check had happened once, a month earlier. The account is now
re-read on each request and a suspended one is refused. Caught because a fresh
seed re-created the demo users and the old session kept working.

### Still interface-only

Signing a commitment (there is no agreement flow yet), and the "Review"
buttons on pending decisions, which open the same indication dialog.

## Phase 8 — what exists now

Seven screens, one new collection, and no new endpoints: these screens read,
and the only thing they write is "mark all read", which Phase 6 already built.

### The ledger

`Transaction` is append-only: one record per movement on one position, with
the direction taken from the kind rather than stored as a sign, and mistakes
corrected by a reversing entry rather than an edit.

**`deployed`, `repaid` and `earnings` were removed from `Commitment`.** They
were stored totals of movements recorded elsewhere, which gives every figure
two homes; a stale copy is worse than a slower read. They are summed from the
ledger now, through `src/server/ledger.ts` — one grouped query per screen.
Only *settled* entries count: an announced capital call has not been paid, and
counting it would overstate both what the campaign holds and what the investor
has parted with.

The four capital states are still never added together. Principal outstanding
is deployed *minus* repaid — a subtraction between two states, never a sum.

The seed still *states* deployed, repaid and earnings as totals, because that
is how a person reads them, then splits each into the entries that would have
produced it: capital called in tranches, principal repaid in instalments,
earnings distributed after. The sums cannot disagree, because the totals are
what the entries were made from. `scripts/check-phase8.ts` re-sums every
position by hand and compares: all four agree, and each campaign's own
`deployed` equals the calls recorded against it.

### Where a figure now comes from

| Screen | Reads |
| --- | --- |
| My investments | positions, with the three movement figures per position |
| Commitments | each position's agreement state and signature deadline |
| Capital deployment | the campaign's own tranche schedule, pro-rated by share |
| Returns & distributions | repayment and distribution entries |
| Transactions | the whole ledger, filtered, searched and paged |
| Documents | agreements, released campaign evidence, settlement statements |
| Notifications | the investor's own records |

**The tranche schedule is the campaign's, not the investor's.** It comes from
the funding application, so it is the same schedule the creator and the
administrator see, and the investor's share is their commitment over the
syndicate's. Where a campaign has no approved application there is no
schedule, and the screen says so rather than inventing stages.

**Investor notifications are written from the ledger.** Each one names a
movement that exists as a transaction, with the same reference and the same
amount, so a notification can always be traced to the entry it reports.

### Four things found by wiring real data in

- **An aggregation silently returned zero.** The capital-state strip read $0
  for deployed, repaid and earnings while the positions table beside it read
  correctly. Mongoose casts a string id to an ObjectId in `find()` but *not*
  inside an aggregation pipeline, where a `$match` on a string matches nothing
  and the sum comes back as 0 rather than as an error. Every id entering a
  pipeline is cast in one place now.
- **A badge showed an unconfirmed number.** The nav carried the design's
  example counts, so a signed-in portal rendered "Notifications 4" until the
  real count (3) arrived. A signed-in portal now draws no badge until the
  server has confirmed one.
- **A notice named the wrong agreement.** The documents screen asserted
  "Sphere of Kings · AGR-2211, signature due 14 Dec" while the agreement
  actually outstanding was on another campaign. It is built from the records
  now, and does not appear when nothing is outstanding.
- **"Download all" had nothing to download.** There is no bundle endpoint, so
  the button is gone for a real account; each row with a file is a link, and
  the rows without one say so.

### Still interface-only

Signing an agreement (there is no signing flow, so agreements and settlement
statements have no file — the screen states this rather than offering a
download that would 404), and the investor settings screen, which has no
Security section in the design.

## Compliance

The rules the UI follows apply to the data layer too:

- The four capital states are stored separately and never summed.
- Platform terms are settings with `approved` and an audit trail, not fixed terms.
- Seeded records carry `illustrative: true` so demonstration data can always be
  told apart from anything the application records.

## Phase 9 — what exists now

The administration portal's first half: six screens, four endpoints, an audit
trail on every change.

### Screens

| Route | Reads | Writes |
| --- | --- | --- |
| `/admin/users` | `listUsers()` | `PATCH /api/admin/users` — role, verification, suspension |
| `/admin/investors` | `listInvestors()` | — |
| `/admin/campaigns` | `getReviewQueue()` | `POST /api/admin/campaigns` — start, approve, request, decline |
| `/admin/applications` | `listFundingApplications()` | — |
| `/admin/partnerships` | `listPartnershipApplications()`, `countOpenEnquiries()` | `PATCH /api/admin/partnerships` |
| `/admin/shark-ready` | `listBlueprintRequests()` | `PATCH /api/admin/shark-ready` |

### Decisions worth knowing

**Review state is a different axis from the public status.** `Campaign.status`
is the lifecycle a visitor sees; `Campaign.reviewState` is where the campaign
sits in the administrator's queue. Only an approval moves the public status,
and the seed derives review state *from* the public lifecycle — a campaign that
is open for syndication, funded or repaying was approved to get there, so
labelling it `Submitted` would put a decision in front of an administrator that
has already been made.

**Emails are masked in the list** (`c•••@example.com`) and shown in full only in
the manage panel an administrator opens for one account.

**The last administrator cannot be locked out.** An administrator cannot remove
their own role or suspend themselves, and the last active administrator cannot
be demoted or suspended by anyone.

**An approval may be below the request, never above it**, and it needs a figure.
Two things make a campaign unapprovable whatever figure is typed, and both are
checked first so the message names the real obstacle: a campaign that has
stated no capital (ask for the figure with *Request information*), and a
campaign with no creator account (nobody to approve it to).

**The funding application is written before the review state.** These are two
documents and there is no transaction across them, so the order decides what a
failure leaves behind. This order leaves the campaign untouched and the
decision simply not made. The other order leaves a campaign marked *Approved*
with no agreed figure anywhere — which is what happened the first time this
ran.

**Telling the creator cannot undo the decision.** The notification and message
are sent after the decision is recorded, inside a `try`, and the response
carries `creatorTold`. A decision that stands with the creator not yet told is
recoverable; a request that fails after writing the approval would invite the
same decision twice.

**Internal notes are never sent.** `reviewNotes` is for administrators, so a
reviewer can write candidly; only what is typed into the creator-message field
reaches the creator.

**Payment is a record, not a transaction.** Shark Ready has no payment
integration, so *Paid* states what an administrator confirmed. `Cancelled` says
so in both columns rather than reading as a request still waiting.

**`Withdrawn` is the applicant's own doing**, so it is not one of the states an
administrator can set on a partnership application. A decline needs a reason.

**No email is sent anywhere.** The partnership endpoint returns
`applicantNotified: false`, and the invite endpoint refuses rather than
pretending.

### A trap this phase walked into

`updateOne` with `upsert` **does not validate the fields it is not given**. The
seeded partnership applications were missing two required fields, which looked
fine until an administrator decided on one — `save()` validates the whole
document and refused. The seed now supplies every required field and calls
`validate()` on each document it wrote, which is what proves them complete.

### Checking it

```powershell
npx tsx scripts/check-phase9.ts
```

Prints the review queue with each approval's tranches and whether they sum, the
most recent audit entries with their actor, and what the creator was told. Add
`--clean` to undo test decisions and put the queue back where the seed leaves
it.

---

## Phase 10 — administration B

Nine screens: the overview, funding, repayments, distributions, transactions,
documents, reports, platform settings and the audit log.

### Two ledgers, and why they are separate

`Transaction` is per investor position. Every figure an investor sees is summed
from it, so it cannot be bypassed.

`CampaignEntry` is per campaign: money that left for a creator, money that came
back from one, and service fees. A tranche release is one movement to the
creator and several calls on the syndicate, and those are different facts about
different parties — storing one as the other would make a campaign's deployment
a sum of investor records that happens to agree, instead of a record of what was
paid.

The two must reconcile. `scripts/check-phase10.ts` re-sums both sides and
compares them per tranche, per collection and against each approved schedule.

### What an action writes

**Release a tranche** — one `Deployment` entry for the amount, one `Capital
call` per signed participant pro rata (the remainder lands on the largest share,
so the parts sum exactly), the tranche marked `Released`, `campaign.deployed`
recomputed *from the ledger* rather than incremented, an audit entry, and a
notification to the creator. Refused if the tranche is already released, if
there are no signed commitments, or if they total zero. A release is never
undone by a second click: it is corrected by an adjusting entry.

**Record a collection** — one `Collection` entry with `distributedAt` left null.
That null is what stops the same money being distributed twice.

**Run a distribution** — principal first, capped at what is still owed, split by
each position's outstanding; earnings are what is left, split by committed
share. Every `Transaction` is written *before* the collections are stamped
`distributedAt`, so a failure leaves the money undistributed rather than
distributed and unrecorded. No fee is deducted: none is recorded anywhere, and
the response says so rather than inventing one.

**Release or withhold a document** — a withheld document leaves the investor's
list entirely; verified by signing in as an investor and looking.

**Change a platform term** — audited per term, and `approved` stays false.
Editing a value and approving it are separate actions, because the seven open
decisions are open until somebody with authority closes them.

### Decisions worth keeping

- **No POST on `/api/admin/transactions`.** The ledger is append-only and every
  entry belongs to the screen that owns the movement. A correction is a
  reversing entry made there, not a row edited here.
- **The funding screen's terms aside is read-only.** There is no per-campaign
  terms record, so it shows the platform defaults, says that is what they are,
  and links to the settings screen. An editable field there would have saved
  nowhere.
- **The repayments screen lists campaigns with deployed capital**, not campaigns
  with an approved application. Principal is owed because capital went out. The
  first version keyed on the application and hid the outstanding principal on
  two campaigns, and its "principal deployed" then disagreed with the funding
  screen's.
- **The seed leaves an approved term alone.** Re-running it resets unapproved
  defaults but never reverts a decision an administrator made.
- **The monthly chart is still illustrative** and labelled so. A real series
  needs a longer history than the seeded data has.

### Two traps this phase found

**Rounding has to be settled across the whole syndicate, not per position.** The
seed first split each position's deployed total by the schedule's ratio, which
left a few dollars on tranche one per position: a tranche labelled $15,000 whose
ledger total read $15,003. Each tranche is now split across the positions at
once, with the remainder on the largest.

**A derived figure must be derived from the thing it describes.** Before that,
the seed had split calls 55/45 and ignored the schedule entirely, so tranche one
deployed $17,050 against its stated $15,000. Both sides agreed with each other
and disagreed with the screen.

### Scripts

- `npx tsx scripts/check-phase10.ts` — reconciles both ledgers. `--clean` undoes
  a test release.
- `npx tsx scripts/reset-settings.ts` — puts the platform terms back, including
  an approved one, which only a test wants.

---

## Phase 11 — the cross-cutting sweep

Not new screens: a pass over everything the first ten phases built, asking two
questions of every mutation. Does it leave a trail? Does the person it affects
find out?

### The bug the sweep existed to find

`Notification.kind` is an enum of five values. Three call sites wrote a value
that is not among them — `'Documents'` for `'Document'` at the document
release, and `'Capital'`, which is not a kind at all, at the distribution run.
Each write was wrapped in its own catch, so the notice was dropped and the
request carried on.

The consequences were not small. **A creator was never told their document had
been released or withheld. An investor was never told money had been
distributed to them.** Both endpoints returned 200 and both screens looked
correct, because the screens show records, and the record was written. Only the
notice was missing, and nothing anywhere said so.

The fix is not the three corrected strings. It is `src/server/notify.ts`: every
notification in the application now goes through one typed helper, so a kind
the schema would reject fails to compile. The catch is still there — a notice
that cannot be written must not roll back a tranche release — but it is now the
unexpected case in one place rather than a silent default in twelve.

`scripts/check-phase11.ts` checks the database rather than the code, because
this bug looks perfectly fine in the source.

### What is audited, and what is deliberately not

The rule: **audit a change to a record that exists; do not audit the creation
of one.** A new record carries its own author and timestamp, so an entry
duplicating it adds nothing and buries the entries that matter.

Audited, twenty-two kinds in all: every administrative decision (campaign
review, funding release and hold, collections, distribution runs, document
release, withhold and reject, platform terms, partnership and Shark Ready
decisions, account changes), every account-security event (registration,
password change, email change, preference change), and two things a creator
does to a record somebody else is looking at — submitting a campaign for
review, and editing one *while it is under review*.

That last one is worth its entry. Editing during review is allowed on purpose,
because it is how a creator answers a request for more information. But it
moves the campaign under the reviewer after they started reading it, and
nothing else records that.

Not audited: contact and partnership submissions, campaign drafts, document
uploads, marketing plan versions, interest indications, blueprint requests,
message replies, read receipts. Each is its own record with its own author and
date, and a draft is private and changes constantly.

### Two gaps in the notification fan-out

**An account was never told what had been done to it.** An administrator could
verify, re-role or suspend somebody and the person found out by being refused.
Each of the three now writes a notice, worded as a statement of fact with no
reason attached — the reason is the administrator's note and may not be the
account holder's business. The response reports `told`, listing what actually
reached them rather than what was attempted.

**The download alert checkbox honoured nothing.** `alertOnDocumentDownload`
was in the schema, read by the profile endpoint, rendered as a ticked box —
and no code anywhere consulted it. It is now saved through
`PATCH /api/account/preferences` as you tick it, and the file route reads it
and tells the owner when somebody else opens one of their documents. The reader
is described by role, never named: the investor screens pseudonymise
participants, and a document owner is no more entitled to the list.

The second-factor checkbox beside it is deliberately *not* wired. Nothing
enforces a second factor, so storing the preference would record a security
measure that does not exist. The screen says which of the two is live.

### Smaller things the sweep corrected

- `document.release` was the audit kind written for a withhold and a reject
  too. The verb now says what happened.
- The audit log's categoriser keyed on the subject alone, so a creator's
  funding application would have filed under "Release" beside the money. It
  keys on the verb as well.
- A rejected unknown field returned Zod's own words — "Unrecognized key(s) in
  object: 'summary'" — to the screen. No form can send a key the schema has not
  got, so this was a developer's message shown to a user. The detail goes to
  the server log and the screen gets a sentence.
- `document.download` fills the audit log's **Access** category, which had a
  metric on screen and no way of ever being anything but zero.

### Scripts

- `npx tsx scripts/check-phase11.ts` — audit coverage by kind and category,
  and every stored notification checked against the schema's enum.
- `npx tsx scripts/clean-phase11.ts` — removes a verification run's account,
  campaign and entries. `--all` also clears entries left by earlier test runs,
  which after a re-seed describe changes that no longer exist.

### Verified

All **54 routes** fetched as the role that owns them — 16 public, 11 creator,
12 investor, 15 admin — every one 200, landing where asked, with a heading and
no error text. Every audit kind introduced this phase triggered and found in
the log, including the selectivity: two profile saves, one `user.email` entry,
because the rename changed no identity. Every repaired notification confirmed
to arrive. Build green at 70/70, `tsc` and lint clean, test data removed.

## Demo accounts and credentials

A deployment-readiness fix, not a phase. The seed used to hash a literal —
`PledgeAdvance!2026` — defined at the top of `scripts/seed.ts`. Anyone who
could read the repository knew the administrator's password on every database
the seed had touched. Three things were wrong, and each needed its own fix.

**The password was published.** There is now no literal anywhere.
`generatePassword()` in `scripts/credentials.ts` makes 24 random bytes
(~144 bits) per account, per run, and the run writes them to
`.seed-credentials.txt`, which is git-ignored. The console prints the path,
not the secrets, so a terminal buffer, a CI log or a screen recording does not
keep them.

A password hash is written with `$setOnInsert`, so re-running the seed never
resets one somebody has since changed. That had a consequence worth stating:
the first version of the writer rewrote the file on every run, so a second run
replaced live passwords with a list of accounts and no passwords — and with no
password reset in the application, that is an unrecoverable lockout. A run that
creates nothing now leaves the file alone. `admin:create` writes to a separate
`.admin-credentials.txt` for the same reason: one file for both would mean
creating an administrator destroys the demo sign-ins.

**The addresses looked real.** They were on `pledgeadvance.com`, a working
domain — so `admin@pledgeadvance.com` could plausibly be a real administrator,
and seeding it risked overwriting a real account or leaving a real-looking one
with a demo password. They are now on `demo.invalid`. RFC 2606 reserves
`.invalid`, so no such domain can ever be registered: a demo account can never
collide with a real one, and `isDemoAccount()` is the whole test for finding
them. `scripts/demo-accounts.ts` is the single definition the seed and the
check scripts share.

**Nothing stopped the seed running against production.** `scripts/guard.ts` now
refuses, on two independent checks:

- `NODE_ENV === 'production'`. No override — there is no correct version of
  seeding a live database.
- Evidence in the data: an account outside the demo domain, or a campaign not
  marked `illustrative`. This is the check that catches the real mistake, a
  `.env.local` still pointing at production, whatever `NODE_ENV` claims.
  `--force` overrides this one, for a development database holding accounts you
  registered while testing.

A refusal exits 1 and explains itself, without a stack trace.

**Two scripts for the production path:**

- `npm run admin:create -- <email> [name]` creates one real administrator on
  any database, including a live one. It refuses a `demo.invalid` address (an
  administrator who cannot be contacted cannot recover the account, and there
  is no password reset yet), and it will not modify an account that already
  exists — promoting somebody is a decision for `/admin/users`, which records
  who made it. `--password-stdin` supplies your own, so it reaches no file.
- `npm run demo:remove` deletes every demo account and the records that existed
  only because of them. It reports and exits by default; `--yes` deletes.
  `--illustrative` also removes the seeded campaigns. It covers the old
  `pledgeadvance.com` addresses too, so a database seeded before this change
  can be cleaned. Audit entries are left: the log is append-only, and what it
  records happened, whoever it happened to.

**Verified.** The seed refused a database holding real accounts (named them,
exit 1), and refused `NODE_ENV=production` even with `--force`. After a clean
re-seed: 8 accounts, 8 distinct passwords, all 8 matching their stored bcrypt
hash; a generated password signed in through NextAuth end to end (200, session
cookie set) and `PledgeAdvance!2026` did not. A no-op re-run preserved the file
and all 8 still verified. `admin:create` refused a demo address, a malformed
address and no argument; created a working administrator that signed in and
reached `/admin` (200); reported and changed nothing on a re-run; rejected an
11-character stdin password and accepted a longer one without writing it
anywhere. With those administrators present the seed refused again, and ran
once they were removed. A stale session for a deleted account returned 401 —
the account is re-read per request, so the token alone is worthless. Ledgers
reconcile after the re-seed, `tsc` and lint clean, build green.

**Still open for deployment** (see the readiness assessment, not this file): no
password reset or email delivery, no payment provider, documents on the local
filesystem, sign-in not rate limited, no tests, no version control, and the
cluster's credential and network access both need narrowing.

## Running in production, against real data

A second deployment-readiness fix. "Production" here means two things at once:
Next in production mode (`npm run build` then `npm start`), and a database
holding only what real users create.

**Its own database, not a wiped one.** `.env.production.local` points at
`pledgeadvance-live` on the same cluster, with its own `NEXTAUTH_SECRET` and
its own `STORAGE_DIR`. Development keeps `.env.local` and the demo data —
nothing was deleted to make this possible, and switching back is one command.
`scripts/load-env.ts` follows Next's own precedence now, so
`NODE_ENV=production npm run admin:create` reaches the live database rather
than quietly creating the administrator in the development one.

**The build failed against an empty database.** Not a cosmetic problem: a
fresh deployment could not be built at all. `HomeView` read `campaigns[0].name`
and five other places indexed `[0]` with no guard — the homepage, the
marketplace, the investor overview and two creator screens. All six now treat
an empty marketplace as a state to render. The first real visitor arrives
before the first campaign does.

**Figures that were asserted rather than read.** Found by looking at every
screen with the live database behind it:

- The admin overview headline said "Twenty-five items are waiting on an
  administrator" whatever the queues held. It is counted now, across all four
  queues, with a lede naming which.
- A creator with no campaign was shown the *illustrative* one as their own —
  name, pledged total, tranche schedule and all. A new account now gets "You
  have not filed a campaign yet."
- The creator document centre asserted "One document is missing, one is in
  review" for an account with nothing on file; investor notifications asserted
  "One is time-limited"; creator messages told an empty inbox it had three
  unread. Each is derived.
- The homepage hero card showed a fixed 61% fill and a fabricated per-investor
  split beside real figures. The fill is computed; the bar shows committed
  against still-open, because who holds which share is the syndicate's business
  and the public read layer does not expose it.
- The featured card hardcoded Sphere of Kings' description, and the marketplace
  hardcoded a link to `/campaigns/sphere-of-kings` — a 404 on any deployment
  whose first campaign is a different one.
- `tranches[2].amount` assumed a three-tranche schedule; an approval with two
  would have thrown.

**Illustrative claims are now conditional.** `NEXT_PUBLIC_DATA_MODE=live`
suppresses "Illustrative design data" in the footer, on the sign-in page and in
six page tickers. The securities notice stays regardless — that one is not a
statement about the data. The default is `demo`, the cautious value: saying
"illustrative" about real data misleads, saying it about illustrative data
costs nothing.

**The design-data fallback became a demo feature.** Three screens fell back to
illustrative rows whenever a real read came back empty. `orDesign()` in
`src/lib/mode.ts` keeps that for a showcase deployment and drops it on a live
one, so an empty read stays empty and the screen's empty state does its job.
Two `live` flags meant "the array is not empty" rather than "these rows came
from the database", which is what made an empty real inbox take the
illustrative headline.

**Verified.** Production build green at 64/64 (six fewer than the demo
database's 70 — there are no campaign detail pages to generate). Twelve public
routes: 200, no errors, and no illustrative label anywhere. Fifteen admin
routes as the real administrator: all 200, with real counts — 1 account, 0
investors, 0 campaigns, $0 outstanding — and the overview reading "Nothing is
waiting on an administrator". Eleven creator and eleven investor routes as
brand-new accounts: all 200, every headline matching an account that has done
nothing yet. The development database was re-checked afterwards: 8 demo
accounts, 6 campaigns, and "Every ledger pair agrees".

**To switch back to the demo data:** stop the production server and run
`npm run dev`, which reads `.env.local`. Both databases persist; neither is
derived from the other.

## Signup without the email step

Two different things were called verification here, and only one was email.

**Email verification was never implemented.** No email provider exists, so
nothing was ever sent. What existed was a promise — "A verification email is on
its way" — and a row reading "Email verification · Pending" that could never
become anything else. Both are gone. Nothing was gated on them.

**Identity verification is a real control**, and it is the only one on who can
commit capital: `/api/investor/interest` refuses an account whose
`verification` is not 'verified', and an administrator grants that from
`/admin/investors`.

`NEXT_PUBLIC_AUTO_VERIFY_SIGNUP="true"` makes registration grant it directly.
It is deliberately a flag rather than a code change, and it defaults to **off**
— a deployment that forgets to set it keeps the check, which is the failure
that costs nothing. The reverse would let anyone who can type an email address
commit capital.

Three things make the grant visible rather than silent:

- The audit entry records `verifiedBy: "Automatic on signup"`, so an
  administrator reading the log can tell a flag from a person.
- The success card says "Granted on signup" rather than showing a verified
  badge that implies somebody looked.
- `/admin/investors` replaces its usual notice with a warning that nothing in
  the queue was reviewed by a person while the flag is on.

Turning it off later does not revoke anything already granted; accounts
verified while it was on keep that status until an administrator changes them.

**It is read at build time.** `NEXT_PUBLIC_` values are compiled in, so
changing the flag needs `npm run build` in production, or a dev-server restart
in development — not just an edit to the env file.

**Also fixed, in the same flow.** The sign-in and registration panels showed
the literals `24` campaigns listed and `$1.28M` committed — two invented
figures at the moment somebody decides whether to trust the platform. Both are
counted now, and fall back to the design numbers only when no page passes any.

**Verified.** A registration through the real form: account created, signed in,
success card reading "You are signed in and your account is ready to use" with
"Identity verification · Granted on signup", and no mention of email
verification anywhere. The records show `verification=verified` with
`verifiedAt` set, and the audit entries carry `verifiedBy`. The gate itself was
tested end to end — a freshly registered investor posting to
`/api/investor/interest` now fails at **400 "No campaign at that address"**
instead of **403 "Your account is not verified for investment yet"**, which is
the gate opening rather than the request being refused later for some other
reason. `/admin/investors` shows the warning. Build green at 64/64, `tsc` and
lint clean, test accounts removed.
