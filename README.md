# PledgeAdvance

A crowdfunding finance marketplace by Creative Design Networks.
**Reach your goal. Raise your potential.**

Next.js 14 (App Router) · React 18 · TypeScript · styled-components 6.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint     # eslint (next/core-web-vitals)
npm run typecheck
```

## Three visual tiers, one design language

| Tier | Routes | Character |
| --- | --- | --- |
| 01 Public | `/`, `/campaigns`, `/campaigns/[slug]`, `/how-it-works`, `/partnerships` | Editorial, magazine-like: chapter numerals, ruled rows, alternating dark/cream/royal/gold bands, Instrument Serif accents |
| 02 Application | `/creator`, `/investor` | Calm and quantitative: grouped sidebar, metric rails, tabular figures, charts that keep capital states apart |
| 03 Institutional | `/admin` | Operational: review queues, configurable controls, alerts, audit log |
| Reference | `/design-system` | Living token and component reference |

## Structure

```
src/
  app/                 routes (server components: metadata only)
  views/               the page bodies ('use client', styled-components)
  components/
    ui/                design-system primitives (the only place styles are invented)
    marketing/         site header/ticker/footer, shared editorial pieces
    portal/            PortalShell — sidebar, top bar, section labels; AdminScreen
    brand/             Logo
    charts/            hand-drawn SVG charts
  data/                illustrative data: campaigns, partnerships, partnership-details,
                       content, platform, creator, investor, admin, and the three
                       portal navigation sets (creator-nav, investor-nav, admin-nav)
  lib/                 registry (styled-components SSR), format (currency), nav (withActive)
  styles/              tokens, theme, global, styled.d.ts
```

Routes are server components so each can export `metadata`; the body is a client
view, because styled-components needs the client boundary.

## Routes

53 routes, all static or statically generated.

**Public (01)** — `/` · `/campaigns` · `/campaigns/[slug]` · `/how-it-works` ·
`/for-creators` · `/for-investors` · `/about` · `/faq` · `/contact` ·
`/partnerships` · `/partnerships/[slug]` (ten tracks) · `/signin` · `/register` ·
`/design-system`

**Creator (02)** — `/creator` · `/creator/campaigns` · `/creator/campaigns/new`
(five-step) · `/creator/applications` · `/creator/marketing-plan` ·
`/creator/documents` · `/creator/shark-ready` · `/creator/funding` ·
`/creator/messages` · `/creator/notifications` · `/creator/settings`

**Investor (02)** — `/investor` · `/investor/opportunities` ·
`/investor/opportunities/[slug]` · `/investor/syndication` · `/investor/portfolio` ·
`/investor/commitments` · `/investor/deployment` · `/investor/distributions` ·
`/investor/transactions` · `/investor/documents` · `/investor/notifications` ·
`/investor/settings`

**Administration (03)** — `/admin` · `/admin/users` · `/admin/investors` ·
`/admin/campaigns` · `/admin/applications` · `/admin/partnerships` ·
`/admin/shark-ready` · `/admin/funding` · `/admin/repayments` ·
`/admin/distributions` · `/admin/transactions` · `/admin/documents` ·
`/admin/reports` · `/admin/settings` · `/admin/audit`

Portal sidebars are real links: each view calls `withActive(nav, 'Label')` from
`src/lib/nav.ts` so the active item is set per route rather than hardcoded in the
data.

## Mobile

Below `md` (768px) the marketing pages are laid out, not just reflowed, and
**nothing scrolls sideways** — every section is a vertical composition:

- **Asymmetric grid** — the two costs in section 01 sit side by side as
  red-ruled cards with the alternative full width beneath them in royal, so
  the shape carries the argument.
- **Numbered spine** — the four how-it-works steps run down a hairline, each
  with a ruled badge, royal for the application moves and gold for the capital
  ones.
- **Quadrants** — the four platform figures, the four capital states, the two
  secondary campaigns and the ten partnership tracks are two-up grids.
- **Bleeds** — the hero's live-syndicate card, the featured opportunity and
  both audience panels run to the screen edge, so section boundaries are
  visible without a rule.

The ticker is a single marquee line below `md` (it stacked to four rows), and
the chapter index wraps into rows of chips. Together these take the homepage
from roughly 13,000px tall to 10,400px at 375px wide.

The same vocabulary carries across the editorial pages:

- `EditorialRow` (`src/components/marketing/Editorial.tsx`) becomes a ledger
  entry below `md` — a mono index with a short rule, the title at 23px, the
  body beneath and the meta as a pill outlined in `currentColor` so it reads
  on light and dark bands alike. Five views share it, so the mobile reading
  rhythm is defined once.
- The ten lifecycle stages on `/how-it-works` use the same numbered spine as
  the homepage steps, with the badge changing from royal to gold at the move
  from review into capital.
- Quadrants cover the capital states on `/for-investors`, the specifics on
  each partnership track, and the prev/next pager at the foot of a track.
- Label-and-value lists (creator eligibility, track requirements) put the
  label above its value as a caption rather than holding a 130px column.
- `StatRail` (`src/components/ui/Card.tsx`) is a two-up plate below `md` with
  the figure over its caption. In one column the two ran together on a line,
  so a figure read as "$214,800Pledged". Fixing the primitive fixed every
  page masthead, the campaign detail figures and the portal rails at once.
- The partnership index and its process steps use the ledger shape too; its
  ten tracks were the tallest block on the site.
- Quadrants also cover the About timeline and the paired figures on a
  campaign detail page.

Every page is checked at 375px and 320px for horizontal overflow.

### The portals

- **Tables become record cards.** `DataTable` (`src/components/ui/Table.tsx`)
  takes the head row as `labels` and generates a per-cell column name below
  `md`, so each row turns into a card of label/value lines and the markup
  stays a real table. Above `md` it behaves exactly as the old `ScrollX`
  did, scrolling to its `min` width inside the card. All 32 tables use it;
  `ScrollX` is no longer used by any view.
- **The sidebar is a drawer** below `lg` — fixed, over a scrim, closing on a
  nav tap, on Escape and on the scrim, with the page behind it locked.
  It used to expand inline and push thirty nav items above the content.
- **`MetricRail` is two up** below `md`, with the figure at 23px.
- **The sidebar is sticky from `lg`**: a screen tall, pinned to the top,
  scrolling inside itself when the section list is longer than the screen.
  Sticky rather than fixed, so it keeps its place in the flex row and the
  content needs no offset.
- **The top bar is pinned** at every width, carrying the page's top padding
  so nothing shows above it, at `zIndex.sticky` — under the drawer, its
  scrim and any modal. On a phone it is one row: the burger, the page you
  are on (truncated, not wrapped), the bell and the avatar. Wrapping, it
  stood 139px tall; it is 81px now.
- **The content has a measure**: `layout.portalMax` (1320px), centred in
  whatever is left beside the sidebar. Left to fill a 1920px screen the
  lede ran past 150 characters and a four-metric rail gave each figure
  390px of its own, so comparing two numbers meant crossing the display.

Two primitives size a figure through the `Figure` component selector rather
than by position (`span:first-child`, `> div > div`). Both structural
selectors caught the wrong element: one set a caption in 26px, the other a
sparkline's sub-label in 23px.

### The tablet band

A table is not too wide for the *screen*, it is too wide for the *column it
sits in*, and those differ by 260px once the portal sidebar appears. So
`DataTable` asks a container query, not a media query: each table becomes
record cards exactly when it stops fitting, whatever the viewport. A 740px
table had 623px on a 768px tablet and 660px on a 1024px laptop, and in both
cases lost its last two columns off the right.

Where the card has room but the table still does not — roughly 520px up —
each record is laid out as a tile of labelled values, `auto-fit` across,
rather than a column of one value per line.

Browsers without container-query support keep the previous behaviour: the
`md` rule stands and the table scrolls within its card.

## Design tokens

Everything comes from `src/styles/tokens.ts`, surfaced through the theme:

- **Colour** — royal purple `#2E1065` → electric violet `#7C3AED`; rich gold `#C9961B` → champagne `#E8C77A`; midnight `#0E0B16`; warm canvas `#FAF8F4`. Gold is reserved for premium financial moments (investor opportunity, earnings, milestones) and never used for ordinary UI.
- **Type** — Bricolage Grotesque (display), Inter (UI), Instrument Serif italic (accent words only), IBM Plex Mono (references). Loaded with `next/font/google`, self-hosted at build, exposed as `--font-*` variables.
- **Figures** — every money value uses `Figure` or `.tabular`, so columns align.
- **Space** 4px scale · **radii** · **shadows** · six breakpoints (420/768/1024/1280/1536).

## House rules the code follows

- Display type is fluid (`clamp`), never fixed, so headlines survive 375px.
- Grids are `auto-fit minmax(...)`, so columns stack rather than squeeze.
- Wide tables live inside `ScrollX`; the page itself never scrolls sideways.
- Touch targets are at least 44px.
- Structure comes from hairlines and ruled rows, not boxes inside boxes.
- No two consecutive marketing bands share a tone.

## Financial integrity rules

These are enforced in the components, not just in copy:

1. **Four capital states stay apart** — committed, deployed, principal repaid, investor earnings. They are never summed into a single "return" figure, and the investor chart draws principal and earnings as two series.
2. **Nothing is guaranteed.** No projected returns, no risk-free language. `RiskNotice` appears wherever capital, returns or participation terms are shown.
3. **Business figures are settings, not product terms.** The $100,000 ceiling, 3–15% band, ~45-day cycle and 20% deployment trigger appear in `data/platform.ts` and surface in the admin console as configurable controls with audit history.
4. **All data is labelled illustrative**, and every footer carries "Not an offer to sell securities".
5. **Shark Ready ($500)** is modelled as a manual request → payment → preparation → upload → release workflow. No automated provider integration is claimed.

See `INTEGRATION.md` for the backend contracts and the open business decisions.

## Campaign artwork

Campaigns carry an optional `photo` (a path under `public/campaigns/`) and
`photoAlt`. `Picture` in `src/components/ui/Card.tsx` renders the photograph
through `next/image` when one is set and falls back to the labelled
`PictureSlot` placeholder when it is not, so a campaign with no artwork still
lays out at the same size. Every asset is 16:9; slots use that ratio so wide
artwork is not cropped. Provenance and licences: `public/campaigns/CREDITS.md`.

The `/about` company photograph is deliberately still a placeholder — it is
Creative Design Networks' own image to supply, not stock.

## Editorial photography

The landing page is not type-only. `public/editorial/` holds the illustrative
photographs: a photographic ground behind the hero, a figure in the aside of
01, a banner under the 02 chapter head, and one in each audience panel. The
hero is art-directed rather than scaled — a wide crop for the band and a tall
one for phones, swapped by media query, because the band is ~2.6:1 on a desktop
and ~0.25:1 on a phone. On phones the hero art is a 460px area at the top of
the band that fades into midnight, not a stretched background.

`src/components/marketing/Art.tsx` holds both primitives — `PhotoGround` (the
art-directed band backdrop) and `PhotoFigure` (a framed editorial figure) — so
there is one implementation of the treatment. `Masthead` takes an optional
`art` prop, which is how `/for-creators`, `/for-investors` and `/about` get
their grounds; `/how-it-works` rolls its own band and uses `PhotoGround`
directly. A masthead without `art` renders exactly as before.

The mobile fade is set against the copy rather than by eye: on a masthead the
lede starts about halfway down the image area, so the gradient is at 0.8 by 52%.

Provenance and licences: `public/editorial/CREDITS.md`.

## The header bar on phones

The lockup, the call to action and the menu button sit on one row. At 375px
that is 335px of space, and the desktop arrangement needed 376 — so below `md`
the bar's gap tightens, the lockup drops to 16px with the glyph scaled to
match, and the call to action takes tighter padding. Its label is never
shortened; it is the one thing in the bar that has to stay legible.

Below 360px nothing fits at a readable size, so the header's lockup shows the
glyph alone. That rule is scoped to lockups passing `mobileSize` — the footer
and the portal have room and keep the word.

The bar still wraps: that is how the open nav drops onto its own line.
