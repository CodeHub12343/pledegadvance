'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { SiteHeader } from '@/components/marketing/SiteHeader';
import { Avatar, AvatarStack, Badge, CountBadge } from '@/components/ui/Badge';
import { ArrowLink, Button, IconButton } from '@/components/ui/Button';
import { Card, ListRow, PictureSlot, StatRail } from '@/components/ui/Card';
import { InlineDrawer } from '@/components/ui/Drawer';
import {
  CheckboxRow,
  Dropzone,
  DropzoneTitle,
  Field,
  FieldGrid,
  Hint,
  Input,
  SearchInput,
  Select,
  Textarea,
} from '@/components/ui/Form';
import { Band, Container, Fill, Row, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail, Sparkline } from '@/components/ui/Metric';
import { ProgressMeter, StackedBar } from '@/components/ui/Progress';
import { EmptyState, LoadingCard, Notice, RiskNotice, SkeletonLine } from '@/components/ui/States';
import { DataTable, Table, Td, Th } from '@/components/ui/Table';
import { Pill, PillRow, Segmented, SegmentButton } from '@/components/ui/Tabs';
import { StepTimeline } from '@/components/ui/Timeline';
import {
  Body,
  Caption,
  CardHeading,
  ChapterHeading,
  DisplayHeading,
  Eyebrow,
  FieldLabel,
  Figure,
  Hero,
  Lead,
  Mono,
  PanelHeading,
  SectionHeading,
  Serif,
} from '@/components/ui/Typography';
import { palette, radii, shadows, space } from '@/styles/tokens';

const Section = styled.section`
  padding-block: ${({ theme }) => theme.space[10]};
  border-top: 1px solid ${({ theme }) => theme.color.line};
`;

const SectionTitle = styled.h2`
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.xxl};
  letter-spacing: ${({ theme }) => theme.letterSpacing.display};
`;

const Specimens = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: ${({ theme }) => theme.space[5]};
  margin-top: ${({ theme }) => theme.space[6]};
`;

const Swatches = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: ${({ theme }) => theme.space[3]};
  margin-top: ${({ theme }) => theme.space[5]};
`;

const Chip = styled.div<{ $color: string; $dark?: boolean }>`
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.color.line};
  overflow: hidden;
`;

const ChipBody = styled.div<{ $color: string }>`
  height: 64px;
  background: ${({ $color }) => $color};
`;

const ChipMeta = styled.div`
  padding: ${({ theme }) => theme.space[2]};
  background: ${({ theme }) => theme.color.surface};
`;

const Scale = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[4]};
  align-items: flex-end;
  margin-top: ${({ theme }) => theme.space[5]};
`;

const Block = styled.div<{ $size: string }>`
  width: ${({ $size }) => $size};
  height: ${({ $size }) => $size};
  background: ${({ theme }) => theme.color.violet200};
  border-radius: 3px;
`;

const colorGroups: { title: string; keys: (keyof typeof palette)[] }[] = [
  {
    title: 'Brand · purple',
    keys: ['royal900', 'royal800', 'royal700', 'violet500', 'violet200', 'violet50'],
  },
  { title: 'Brand · gold', keys: ['gold700', 'gold600', 'gold400', 'gold100'] },
  {
    title: 'Dark surfaces',
    keys: ['midnight', 'midnight700', 'midnight600', 'midnight400', 'midnight300'],
  },
  { title: 'Light surfaces', keys: ['canvas', 'surface', 'surfaceSunken', 'line', 'lineStrong'] },
  { title: 'Text', keys: ['ink', 'inkMuted', 'inkSubtle', 'inkDisabled'] },
  { title: 'Status', keys: ['success', 'warning', 'danger'] },
];

export function DesignSystemView() {
  const [pill, setPill] = useState('All');
  const [seg, setSeg] = useState('one');

  return (
    <>
      <SiteHeader />
      <Band $tone="midnight" $tight>
        <Container>
          <Eyebrow $tone="gold">Design system</Eyebrow>
          <Hero style={{ fontSize: 'clamp(36px, 4.6vw, 68px)', marginTop: 20 }}>
            One language,
            <br />
            three <Serif $tone="gold">experiences</Serif>.
          </Hero>
          <Lead $onDark style={{ marginTop: 22, maxWidth: 560 }}>
            The public site, the financial application and the institutional tools share these
            tokens and components. Each tier adapts the hierarchy, never the language.
          </Lead>
          <div style={{ marginTop: 36 }}>
            <StatRail $onDark>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  4
                </Figure>
                <Caption $onDark>Type families</Caption>
              </div>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  6
                </Figure>
                <Caption $onDark>Breakpoints</Caption>
              </div>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  24
                </Figure>
                <Caption $onDark>Spacing steps</Caption>
              </div>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  12
                </Figure>
                <Caption $onDark>Component modules</Caption>
              </div>
            </StatRail>
          </div>
        </Container>
      </Band>

      <Band $tone="canvas" $tight>
        <Container>
          {/* ---------- COLOR ---------- */}
          <Section style={{ borderTop: 0 }}>
            <SectionTitle>Color</SectionTitle>
            <Body style={{ marginTop: 10, maxWidth: 640 }}>
              Purple carries identity and primary action. Gold is reserved for premium financial
              moments — investor opportunity, earnings, milestones — and is never used for ordinary
              UI. Neutrals hold readability; dark bands create contrast.
            </Body>
            {colorGroups.map((g) => (
              <div key={g.title} style={{ marginTop: 28 }}>
                <Caption>{g.title.toUpperCase()}</Caption>
                <Swatches>
                  {g.keys.map((k) => (
                    <Chip key={k} $color={palette[k]}>
                      <ChipBody $color={palette[k]} />
                      <ChipMeta>
                        <div style={{ fontSize: 12, fontWeight: 600 }}>{k}</div>
                        <Mono>{palette[k]}</Mono>
                      </ChipMeta>
                    </Chip>
                  ))}
                </Swatches>
              </div>
            ))}
          </Section>

          {/* ---------- TYPE ---------- */}
          <Section>
            <SectionTitle>Typography</SectionTitle>
            <Body style={{ marginTop: 10, maxWidth: 640 }}>
              Bricolage Grotesque for display, Inter for interface, Instrument Serif italic for
              accent words only, IBM Plex Mono for references. Every financial figure uses tabular
              numerals so columns align.
            </Body>
            <Stack $gap="md" style={{ marginTop: 28 }}>
              <div>
                <Caption>HERO · CLAMP(46–104PX) · BRICOLAGE GROTESQUE</Caption>
                <Hero>Raise your potential</Hero>
              </div>
              <div>
                <Caption>DISPLAY</Caption>
                <DisplayHeading>Reach your goal</DisplayHeading>
              </div>
              <div>
                <Caption>CHAPTER</Caption>
                <ChapterHeading>Four states of money</ChapterHeading>
              </div>
              <div>
                <Caption>SECTION</Caption>
                <SectionHeading>Live opportunities</SectionHeading>
              </div>
              <div>
                <Caption>PANEL / CARD</Caption>
                <PanelHeading>Capital requirements</PanelHeading>
                <CardHeading>Sphere of Kings</CardHeading>
              </div>
              <div>
                <Caption>ACCENT · INSTRUMENT SERIF ITALIC</Caption>
                <ChapterHeading>
                  Transparency first. <Serif $tone="gold">Promises never.</Serif>
                </ChapterHeading>
              </div>
              <div>
                <Caption>FIGURES · TABULAR</Caption>
                <Row $gap="lg" $align="baseline">
                  <Figure $size="xxl" $display>
                    $1,284,500
                  </Figure>
                  <Figure $size="xl" $tone="gold">
                    $842,000
                  </Figure>
                  <Figure $size="lg" $tone="success">
                    $611,400
                  </Figure>
                  <Figure $tone="danger">−$6,000</Figure>
                </Row>
              </div>
              <div>
                <Caption>BODY · INTER</Caption>
                <Lead>Lead paragraph, used under display headings.</Lead>
                <Body>
                  Body copy at 16px with a 1.65 line height, capped near 70 characters for
                  readability.
                </Body>
                <Body $size="sm">Small body, for supporting detail inside cards and rails.</Body>
                <Caption>Caption, for labels and figure annotations.</Caption>
                <div>
                  <Mono>TRN-2049-DEP</Mono>
                </div>
              </div>
            </Stack>
          </Section>

          {/* ---------- SPACE / RADIUS / SHADOW ---------- */}
          <Section>
            <SectionTitle>Space, radius, elevation</SectionTitle>
            <Specimens>
              <div>
                <Caption>SPACING · 4PX BASE</Caption>
                <Scale>
                  {[2, 4, 6, 8, 10, 12].map((i) => (
                    <div key={i}>
                      <Block $size={space[i as keyof typeof space]} />
                      <Mono>{space[i as keyof typeof space]}</Mono>
                    </div>
                  ))}
                </Scale>
              </div>
              <div>
                <Caption>RADIUS</Caption>
                <Scale>
                  {(['sm', 'md', 'lg', 'xl', 'xxl'] as const).map((r) => (
                    <div key={r}>
                      <div
                        style={{
                          width: 56,
                          height: 56,
                          background: palette.violet200,
                          borderRadius: radii[r],
                        }}
                      />
                      <Mono>{r}</Mono>
                    </div>
                  ))}
                </Scale>
              </div>
              <div>
                <Caption>ELEVATION</Caption>
                <Scale>
                  {(['sm', 'md', 'lg'] as const).map((s) => (
                    <div key={s}>
                      <div
                        style={{
                          width: 72,
                          height: 56,
                          background: palette.surface,
                          borderRadius: radii.md,
                          boxShadow: shadows[s],
                        }}
                      />
                      <Mono>{s}</Mono>
                    </div>
                  ))}
                </Scale>
              </div>
            </Specimens>
          </Section>

          {/* ---------- BUTTONS & BADGES ---------- */}
          <Section>
            <SectionTitle>Actions and status</SectionTitle>
            <Caption>BUTTONS · MINIMUM 44PX TOUCH TARGET</Caption>
            <Row $gap="sm" style={{ marginTop: 14 }}>
              <Button $variant="primary">Primary</Button>
              <Button $variant="gold">Gold</Button>
              <Button $variant="secondary">Secondary</Button>
              <Button $variant="ghost">Ghost</Button>
              <Button $variant="danger">Danger</Button>
              <Button $variant="primary" disabled>
                Disabled
              </Button>
              <IconButton aria-label="Example icon button">
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M1 7h12M7 1v12" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              </IconButton>
              <ArrowLink as="button" type="button">
                Arrow link
              </ArrowLink>
            </Row>

            <Caption style={{ display: 'block', marginTop: 28 }}>BADGES</Caption>
            <Row $gap="sm" style={{ marginTop: 14 }}>
              <Badge>Neutral</Badge>
              <Badge $tone="royal">Royal</Badge>
              <Badge $tone="gold">Gold</Badge>
              <Badge $tone="success">Syndication open</Badge>
              <Badge $tone="warning">In review</Badge>
              <Badge $tone="danger">Past target</Badge>
              <Badge $tone="featured">Featured</Badge>
              <CountBadge>12</CountBadge>
            </Row>

            <Caption style={{ display: 'block', marginTop: 28 }}>FILTERS AND TABS</Caption>
            <Row $gap="lg" style={{ marginTop: 14 }}>
              <PillRow>
                {['All', 'Tabletop', 'Hardware'].map((p) => (
                  <Pill key={p} type="button" $active={pill === p} onClick={() => setPill(p)}>
                    {p}
                  </Pill>
                ))}
              </PillRow>
              <Segmented>
                {(['one', 'two', 'three'] as const).map((s) => (
                  <SegmentButton
                    key={s}
                    type="button"
                    $active={seg === s}
                    onClick={() => setSeg(s)}
                  >
                    {s}
                  </SegmentButton>
                ))}
              </Segmented>
            </Row>

            <Caption style={{ display: 'block', marginTop: 28 }}>IDENTITY</Caption>
            <AvatarStack style={{ marginTop: 14 }}>
              <Avatar $bg={palette.royal900}>A</Avatar>
              <Avatar $bg={palette.royal700}>B</Avatar>
              <Avatar $bg={palette.violet500}>C</Avatar>
              <Avatar $bg={palette.gold600}>D</Avatar>
              <Caption>4 investors participating</Caption>
            </AvatarStack>
          </Section>

          {/* ---------- DATA ---------- */}
          <Section>
            <SectionTitle>Financial data</SectionTitle>
            <div style={{ marginTop: 20 }}>
              <MetricRail>
                <Metric label="Committed" value="$186,000" sub="7 positions" />
                <Metric
                  label="Deployed"
                  value="$142,500"
                  sub="77% of committed"
                  tone="gold"
                  spark={[8, 14, 22, 30, 42, 58, 74, 96]}
                />
                <Metric label="Principal repaid" value="$96,400" sub="Before earnings" tone="success" />
                <Metric label="Investor earnings" value="$8,240" sub="Per agreement" tone="royal" />
              </MetricRail>
            </div>

            <Specimens>
              <Card $pad="md">
                <Caption>PROGRESS METER</Caption>
                <div style={{ marginTop: 14 }}>
                  <ProgressMeter value={64} caption="$214,800 pledged" rightCaption="64% of goal" />
                </div>
              </Card>
              <Card $pad="md">
                <Caption>STACKED CAPITAL BAR</Caption>
                <div style={{ marginTop: 14 }}>
                  <StackedBar
                    height={12}
                    showLegend
                    segments={[
                      { label: 'Deployed', value: 36, color: palette.gold600 },
                      { label: 'Committed', value: 25, color: palette.violet500 },
                      { label: 'Sought', value: 39, color: palette.line },
                    ]}
                  />
                </div>
              </Card>
              <Card $pad="md">
                <Caption>SPARKLINE</Caption>
                <div style={{ marginTop: 18 }}>
                  <Sparkline values={[4, 9, 7, 14, 19, 17, 28, 36]} width={160} height={46} />
                </div>
              </Card>
            </Specimens>

            <Card $pad="md" style={{ marginTop: 20 }}>
              <Caption>TABLE</Caption>
              <DataTable labels={['Campaign', 'Status', 'Committed', 'Reference']} min="420px">
                <Table style={{ marginTop: 12 }}>
                  <thead>
                    <tr>
                      <Th>Campaign</Th>
                      <Th>Status</Th>
                      <Th $align="right">Committed</Th>
                      <Th $align="right">Reference</Th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <Td $strong>Sphere of Kings</Td>
                      <Td>
                        <Badge $tone="success">Deploying</Badge>
                      </Td>
                      <Td $align="right" $numeric>
                        $20,000
                      </Td>
                      <Td $align="right" $mono $tone="muted">
                        <Mono>CMT-2044-IVD</Mono>
                      </Td>
                    </tr>
                    <tr>
                      <Td $strong>[CAMPAIGN NAME]</Td>
                      <Td>
                        <Badge $tone="warning">Pending</Badge>
                      </Td>
                      <Td $align="right" $numeric>
                        $12,500
                      </Td>
                      <Td $align="right" $mono $tone="muted">
                        <Mono>CMT-2028-IVC</Mono>
                      </Td>
                    </tr>
                  </tbody>
                </Table>
              </DataTable>
            </Card>

            <Card $pad="md" style={{ marginTop: 20 }}>
              <Caption>PROGRESS TIMELINE</Caption>
              <div style={{ marginTop: 18 }}>
                <StepTimeline
                  steps={[
                    { label: 'Submitted', when: '18 Nov', state: 'done' },
                    { label: 'Reviewed', when: '26 Nov', state: 'done' },
                    { label: 'Syndicating', when: '01 Dec', state: 'current' },
                    { label: 'Settlement', when: 'Pending', state: 'upcoming' },
                  ]}
                />
              </div>
            </Card>
          </Section>

          {/* ---------- FORMS ---------- */}
          <Section>
            <SectionTitle>Forms</SectionTitle>
            <Card $pad="lg" style={{ marginTop: 20 }}>
              <FieldGrid>
                <Field>
                  <FieldLabel htmlFor="ds-text">Text input</FieldLabel>
                  <Input id="ds-text" placeholder="Campaign name" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="ds-amount">Amount · emphasis</FieldLabel>
                  <Input id="ds-amount" defaultValue="$20,000" $emphasis />
                  <Hint>Tabular numerals, heavier weight, royal border.</Hint>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ds-select">Select</FieldLabel>
                  <Select id="ds-select" defaultValue="staged">
                    <option value="staged">Staged against milestones</option>
                    <option value="single">Single release</option>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ds-invalid">Invalid state</FieldLabel>
                  <Input id="ds-invalid" $invalid defaultValue="not-an-email" aria-invalid />
                  <Hint $tone="danger">Enter a valid email address.</Hint>
                </Field>
                <Field>
                  <FieldLabel htmlFor="ds-search">Search</FieldLabel>
                  <SearchInput id="ds-search" type="search" placeholder="Search campaigns" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="ds-disabled">Disabled</FieldLabel>
                  <Input id="ds-disabled" disabled defaultValue="Locked after approval" />
                </Field>
              </FieldGrid>

              <div style={{ marginTop: 20 }}>
                <FieldLabel htmlFor="ds-area">Textarea</FieldLabel>
                <Textarea id="ds-area" placeholder="Marketing objectives" />
              </div>

              <div style={{ marginTop: 20 }}>
                <FieldLabel>Document upload</FieldLabel>
                <Dropzone>
                  <DropzoneTitle>Drop a file, or choose one</DropzoneTitle>
                  <Caption>PDF, DOCX or XLSX · up to 25 MB</Caption>
                  <Button type="button" $variant="secondary" $size="sm" style={{ marginTop: 14 }}>
                    Choose file
                  </Button>
                </Dropzone>
              </div>

              <div style={{ marginTop: 20 }}>
                <CheckboxRow>
                  <input id="ds-check" type="checkbox" />
                  <label htmlFor="ds-check">
                    Consent and risk acknowledgement, required before any commitment.
                  </label>
                </CheckboxRow>
              </div>
            </Card>
          </Section>

          {/* ---------- STATES ---------- */}
          <Section>
            <SectionTitle>States and surfaces</SectionTitle>
            <Specimens>
              <Card $pad="sm">
                <Caption>EMPTY</Caption>
                <EmptyState
                  title="Nothing here yet"
                  body="An empty state always says what to do next."
                  action={
                    <Button type="button" $variant="primary" $size="sm">
                      Take the action
                    </Button>
                  }
                />
              </Card>
              <div>
                <Caption>LOADING</Caption>
                <div style={{ marginTop: 8 }}>
                  <LoadingCard />
                </div>
                <div style={{ marginTop: 12 }}>
                  <SkeletonLine $w="70%" />
                  <SkeletonLine $w="40%" />
                </div>
              </div>
              <Stack $gap="sm">
                <Caption>NOTICES</Caption>
                <Notice tone="info" title="Information">
                  Neutral context, violet tint.
                </Notice>
                <Notice tone="success" title="Success">
                  Something was recorded.
                </Notice>
                <Notice tone="warning" title="Attention">
                  An action is held pending a decision.
                </Notice>
                <Notice tone="danger" title="Error">
                  Nothing was saved.
                </Notice>
              </Stack>
            </Specimens>

            <div style={{ marginTop: 24 }}>
              <RiskNotice>
                Required wherever capital, returns or participation terms appear. Never softened,
                never collapsed into a footnote.
              </RiskNotice>
            </div>

            <Specimens>
              <Card $pad="md">
                <Caption>CARD · SURFACE</Caption>
                <PanelHeading style={{ marginTop: 8 }}>Default surface card</PanelHeading>
                <div style={{ marginTop: 12 }}>
                  <ListRow>Ruled list rows, not nested boxes</ListRow>
                  <ListRow $last>Hairlines carry the structure</ListRow>
                </div>
              </Card>
              <Card $tone="midnight" $pad="md">
                <Caption $onDark>CARD · MIDNIGHT</Caption>
                <PanelHeading style={{ color: '#FFFFFF', marginTop: 8 }}>
                  Dark financial panel
                </PanelHeading>
                <Body $onDark $size="sm" style={{ marginTop: 10 }}>
                  Used for portfolio and syndicate figures.
                </Body>
              </Card>
              <InlineDrawer>
                <Caption>DRAWER / MODAL SHELL</Caption>
                <PanelHeading style={{ marginTop: 8 }}>Commitment drawer</PanelHeading>
                <Body $size="sm" style={{ marginTop: 10 }}>
                  Closes on Escape and scrim click; the caller owns open state.
                </Body>
              </InlineDrawer>
            </Specimens>

            <div style={{ marginTop: 20 }}>
              <Card $pad="sm">
                <Caption>IMAGE SLOT</Caption>
                <PictureSlot style={{ borderRadius: 10, marginTop: 10 }}>
                  Campaign photography · replace 1:1 with the production asset
                </PictureSlot>
              </Card>
            </div>
          </Section>

          {/* ---------- RESPONSIVE ---------- */}
          <Section>
            <SectionTitle>Responsive rules</SectionTitle>
            <Row $gap="lg" style={{ marginTop: 20 }}>
              <Fill $grow={1} $basis="320px">
                <Card $pad="md">
                  <PanelHeading>Breakpoints</PanelHeading>
                  <div style={{ marginTop: 12 }}>
                    <ListRow>
                      <span style={{ flex: '999 1 auto' }}>Small mobile</span>
                      <Mono>&lt; 420px</Mono>
                    </ListRow>
                    <ListRow>
                      <span style={{ flex: '999 1 auto' }}>Large mobile</span>
                      <Mono>420px</Mono>
                    </ListRow>
                    <ListRow>
                      <span style={{ flex: '999 1 auto' }}>Tablet</span>
                      <Mono>768px</Mono>
                    </ListRow>
                    <ListRow>
                      <span style={{ flex: '999 1 auto' }}>Laptop</span>
                      <Mono>1024px</Mono>
                    </ListRow>
                    <ListRow>
                      <span style={{ flex: '999 1 auto' }}>Desktop</span>
                      <Mono>1280px</Mono>
                    </ListRow>
                    <ListRow $last>
                      <span style={{ flex: '999 1 auto' }}>Large desktop</span>
                      <Mono>1536px</Mono>
                    </ListRow>
                  </div>
                </Card>
              </Fill>
              <Fill $grow={1} $basis="320px">
                <Card $pad="md">
                  <PanelHeading>Rules the layout obeys</PanelHeading>
                  <div style={{ marginTop: 12 }}>
                    <ListRow>Display type is fluid (clamp), never fixed</ListRow>
                    <ListRow>Grids use auto-fit, so columns stack rather than squeeze</ListRow>
                    <ListRow>Tables scroll inside a bounded region, never the page</ListRow>
                    <ListRow>Touch targets stay at or above 44px</ListRow>
                    <ListRow $last>No horizontal overflow at any width</ListRow>
                  </div>
                </Card>
              </Fill>
            </Row>
          </Section>
        </Container>
      </Band>

      <SiteFooter />
    </>
  );
}
