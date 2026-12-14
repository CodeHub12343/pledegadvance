'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { Accordion, CtaHeading, Masthead } from '@/components/marketing/Editorial';
import { ChapterHead } from '@/components/marketing/Shared';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { SiteHeader, Ticker } from '@/components/marketing/SiteHeader';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SearchInput } from '@/components/ui/Form';
import { Aside, Band, Container, Fill, Row, Stack } from '@/components/ui/Layout';
import { EmptyState, RiskNotice } from '@/components/ui/States';
import { Pill, PillRow } from '@/components/ui/Tabs';
import { Body, Caption, PanelHeading, Serif } from '@/components/ui/Typography';
import { generalFaq } from '@/data/content';
import { riskCopy } from '@/data/platform';

const topics = Object.keys(generalFaq) as (keyof typeof generalFaq)[];

const TopicBlock = styled.section`
  margin-top: ${({ theme }) => theme.space[12]};
  scroll-margin-top: 24px;
`;

const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[4]};
  align-items: center;
  margin-top: ${({ theme }) => theme.space[7]};
  padding-bottom: ${({ theme }) => theme.space[6]};
  border-bottom: 1px solid ${({ theme }) => theme.color.line};
`;

export function FaqView() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<'All' | keyof typeof generalFaq>('All');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return topics
      .filter((t) => topic === 'All' || topic === t)
      .map((t) => ({
        topic: t,
        items: generalFaq[t].filter(
          (i) => !q || i.q.toLowerCase().includes(q) || i.a.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [query, topic]);

  const count = results.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <Ticker
        items={['FREQUENTLY ASKED QUESTIONS', '6 TOPICS', 'NO GUARANTEED RETURNS']}
      />
      <SiteHeader />

      <Masthead
        eyebrow="Frequently asked questions"
        title={
          <>
            The questions
            <br />
            before the
            <br />
            <Serif $tone="gold">paperwork</Serif>.
          </>
        }
        lede="Eligibility, participation, financing, repayment, documentation, risk and accounts — answered without hedging. Where something is undecided, it says so."
        contents={topics.map((t, i) => ({
          href: `#${t.toLowerCase().replace(/\s+/g, '-')}`,
          label: `0${i + 1} ${t.toUpperCase()}`,
        }))}
      />

      <Band $tone="canvas">
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="01" title="Find an answer" />
            <Caption>
              {count} question{count === 1 ? '' : 's'} shown
            </Caption>
          </Row>

          <Controls>
            <Fill $grow={1} $basis="260px">
              <SearchInput
                type="search"
                placeholder="Search questions"
                aria-label="Search questions"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </Fill>
            <PillRow>
              <Pill
                type="button"
                $active={topic === 'All'}
                aria-pressed={topic === 'All'}
                onClick={() => setTopic('All')}
              >
                All topics
              </Pill>
              {topics.map((t) => (
                <Pill
                  key={t}
                  type="button"
                  $active={topic === t}
                  aria-pressed={topic === t}
                  onClick={() => setTopic(t)}
                >
                  {t}
                </Pill>
              ))}
            </PillRow>
          </Controls>

          {results.length === 0 ? (
            <EmptyState
              title="No questions match that search"
              body="Try a different term, or contact the team directly — a real answer beats a near miss."
              action={
                <Row $gap="sm" $justify="center">
                  <Button type="button" $variant="secondary" onClick={() => setQuery('')}>
                    Clear search
                  </Button>
                  <ButtonLink as={Link} href="/contact" $variant="primary">
                    Contact us
                  </ButtonLink>
                </Row>
              }
            />
          ) : (
            <Row $gap="xl" $align="start">
              <Fill $grow={999} $basis="560px">
                {results.map((g, gi) => (
                  <TopicBlock key={g.topic} id={g.topic.toLowerCase().replace(/\s+/g, '-')}>
                    <Row $justify="between" $align="baseline" $gap="md">
                      <ChapterHead no={`0${topics.indexOf(g.topic) + 1}`} title={g.topic} />
                      <Caption>
                        {g.items.length} question{g.items.length === 1 ? '' : 's'}
                      </Caption>
                    </Row>
                    <div style={{ marginTop: 20 }}>
                      <Accordion items={g.items} startOpen={gi === 0 ? 0 : null} />
                    </div>
                  </TopicBlock>
                ))}
              </Fill>

              <Aside $basis="300px">
                <Stack $gap="sm" style={{ marginTop: 48 }}>
                  <Card $tone="violet" $pad="md">
                    <PanelHeading>Still unanswered?</PanelHeading>
                    <Body $size="sm" style={{ marginTop: 10 }}>
                      Four contact routes, each with a stated response time. Partnership and
                      investor enquiries go straight to the people who can answer them.
                    </Body>
                    <ArrowLink as={Link} href="/contact" style={{ marginTop: 14 }}>
                      Contact the team
                    </ArrowLink>
                  </Card>
                  <Card $pad="md">
                    <PanelHeading>Read the mechanics</PanelHeading>
                    <Body $size="sm" style={{ marginTop: 10 }}>
                      The ten-stage lifecycle covers review, syndication, staged deployment,
                      repayment and settlement in full.
                    </Body>
                    <ArrowLink as={Link} href="/how-it-works" style={{ marginTop: 14 }}>
                      How it works
                    </ArrowLink>
                  </Card>
                </Stack>
              </Aside>
            </Row>
          )}

          <div style={{ marginTop: 44 }}>
            <RiskNotice>{riskCopy.short}</RiskNotice>
          </div>
        </Container>
      </Band>

      <Band $tone="gold" $tight>
        <Container>
          <Row $gap="xl" $align="center">
            <CtaHeading>
              Ask us the one
              <br />
              that <Serif>isn&rsquo;t</Serif> here.
            </CtaHeading>
            <Aside $basis="300px">
              <Stack $gap="sm">
                <ButtonLink as={Link} href="/contact" $variant="dark" $size="lg" $block>
                  Contact the team
                </ButtonLink>
                <ButtonLink as={Link} href="/register" $variant="secondary" $size="lg" $block>
                  Create an account
                </ButtonLink>
              </Stack>
            </Aside>
          </Row>
        </Container>
      </Band>

      <SiteFooter />
    </>
  );
}
