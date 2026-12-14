'use client';

import Link from 'next/link';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { SiteHeader } from '@/components/marketing/SiteHeader';
import { ButtonLink } from '@/components/ui/Button';
import { Band, Container, Row } from '@/components/ui/Layout';
import { Body, DisplayHeading, Eyebrow, Serif } from '@/components/ui/Typography';

export function NotFoundView() {
  return (
    <>
      <SiteHeader />
      <Band $tone="midnight">
        <Container>
          <Eyebrow $tone="gold">404</Eyebrow>
          <DisplayHeading style={{ margin: '18px 0 20px' }}>
            That page isn&rsquo;t <Serif $tone="gold">here</Serif>.
          </DisplayHeading>
          <Body $onDark style={{ maxWidth: 440, marginBottom: 28 }}>
            The link may be out of date, or the campaign may no longer be listed. The marketplace
            index is the quickest way back.
          </Body>
          <Row $gap="sm">
            <ButtonLink as={Link} href="/" $variant="gold" $size="lg">
              Back to the homepage
            </ButtonLink>
            <ButtonLink as={Link} href="/campaigns" $variant="onDark" $size="lg">
              Explore campaigns
            </ButtonLink>
          </Row>
        </Container>
      </Band>
      <SiteFooter compact />
    </>
  );
}
