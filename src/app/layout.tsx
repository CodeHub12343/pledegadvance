import type { Metadata, Viewport } from 'next';
import {
  Bricolage_Grotesque,
  IBM_Plex_Mono,
  Instrument_Serif,
  Inter,
} from 'next/font/google';
import type { ReactNode } from 'react';
import { StyledComponentsRegistry } from '@/lib/registry';
import { AuthProvider } from '@/lib/session-provider';

/* Self-hosted at build time: no render-blocking request to Google. */
const display = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const body = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://pledgeadvance.com'),
  title: {
    default: 'PledgeAdvance — Reach your goal. Raise your potential.',
    template: '%s · PledgeAdvance',
  },
  description:
    'A crowdfunding finance marketplace connecting campaign creators with investors and financing partners who fund the marketing window that decides a campaign.',
  applicationName: 'PledgeAdvance',
  openGraph: {
    title: 'PledgeAdvance — Reach your goal. Raise your potential.',
    description:
      'Marketing capital for live crowdfunding campaigns, syndicated by investors, released against milestones.',
    siteName: 'PledgeAdvance',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0E0B16',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${serif.variable} ${mono.variable}`}
    >
      <body>
        <AuthProvider>
          <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
        </AuthProvider>
      </body>
    </html>
  );
}
