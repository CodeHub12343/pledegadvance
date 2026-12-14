'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { Logo } from '@/components/brand/Logo';
import { Container } from '@/components/ui/Layout';
import { showsIllustrativeData } from '@/lib/mode';

const Foot = styled.footer`
  background: ${({ theme }) => theme.color.midnight};
  color: ${({ theme }) => theme.color.onDarkSubtle};
`;

/** Below md the link groups sit two up, not as four stacked lists. */
const Top = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[8]} ${({ theme }) => theme.space[5]};
  padding-block: ${({ theme }) => theme.space[10]} ${({ theme }) => theme.space[8]};

  ${({ theme }) => theme.media.md} {
    display: flex;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space[12]};
    padding-block: ${({ theme }) => theme.space[12]} ${({ theme }) => theme.space[9]};
  }
`;

const Brand = styled.div`
  grid-column: 1 / -1;
  min-width: 0;

  ${({ theme }) => theme.media.md} {
    flex: 1 1 300px;
  }
`;

const Blurb = styled.p`
  margin-top: ${({ theme }) => theme.space[4]};
  font-size: ${({ theme }) => theme.fontSize.xs};
  line-height: ${({ theme }) => theme.lineHeight.body};
  max-width: 280px;
`;

const Col = styled.div`
  min-width: 0;

  ${({ theme }) => theme.media.md} {
    flex: 0 1 180px;
  }
`;

const ColTitle = styled.div`
  font-size: ${({ theme }) => theme.fontSize.micro};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  letter-spacing: ${({ theme }) => theme.letterSpacing.label};
  text-transform: uppercase;
  color: ${({ theme }) => theme.color.onDark};
  margin-bottom: ${({ theme }) => theme.space[3]};
`;

const ColLinks = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[2]};

  a {
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.color.onDarkSubtle};
  }
  a:hover {
    color: ${({ theme }) => theme.color.gold400};
  }
`;

const Legal = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[5]};
  justify-content: space-between;
  padding-block: ${({ theme }) => theme.space[5]} ${({ theme }) => theme.space[8]};
  border-top: 1px solid ${({ theme }) => theme.color.midnight400};
  font-size: ${({ theme }) => theme.fontSize.xxs};
`;

const columns = [
  {
    title: 'Platform',
    links: [
      { label: 'Explore campaigns', href: '/campaigns' },
      { label: 'How it works', href: '/how-it-works' },
      { label: 'For creators', href: '/for-creators' },
      { label: 'For investors', href: '/for-investors' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Partnerships', href: '/partnerships' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    title: 'Access',
    links: [
      { label: 'Sign in', href: '/signin' },
      { label: 'Create an account', href: '/register' },
      { label: 'Creator portal', href: '/creator' },
      { label: 'Investor portal', href: '/investor' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Risk disclosures', href: '/how-it-works#risk' },
      { label: 'Terms', href: '/how-it-works#risk' },
      { label: 'Privacy', href: '/how-it-works#risk' },
      { label: 'Agreements', href: '/how-it-works#risk' },
    ],
  },
];

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <Foot>
      {compact ? null : (
        <Container>
          <Top>
            <Brand>
              <Logo size={18} />
              <Blurb>A crowdfunding finance marketplace by Creative Design Networks.</Blurb>
            </Brand>
            {columns.map((col) => (
              <Col key={col.title}>
                <ColTitle>{col.title}</ColTitle>
                <ColLinks>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ColLinks>
              </Col>
            ))}
          </Top>
        </Container>
      )}
      <Container>
        <Legal>
          <span>© 2026 PledgeAdvance.com · Creative Design Networks</span>
          {/*
            The securities notice stands whatever the data is. The illustrative
            half is a statement of fact about this deployment, so it appears
            only while it is true — see src/lib/mode.ts.
          */}
          <span>
            {showsIllustrativeData
              ? 'Illustrative design data. Not an offer to sell securities.'
              : 'Not an offer to sell securities.'}
          </span>
        </Legal>
      </Container>
    </Foot>
  );
}
