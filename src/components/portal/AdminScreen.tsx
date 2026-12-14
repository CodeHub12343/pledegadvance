'use client';

import type { ReactNode } from 'react';
import { PortalLede, PortalShell, PortalTitle } from '@/components/portal/PortalShell';
import { Fill, Row } from '@/components/ui/Layout';
import { Caption, Eyebrow, Figure } from '@/components/ui/Typography';
import { adminNavigation } from '@/data/admin-nav';
import { withActive } from '@/lib/nav';

/**
 * Shared chrome for every administration screen: the 15-item operations nav,
 * a pinned queue widget, and the editorial title block the public tier uses.
 */
export function AdminScreen({
  active,
  crumbs,
  eyebrow,
  title,
  lede,
  widgetLabel,
  widgetValue,
  widgetNote,
  actions,
  children,
}: {
  active: string;
  crumbs: string[];
  eyebrow: string;
  title: ReactNode;
  lede: string;
  widgetLabel: string;
  widgetValue: string;
  widgetNote: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <PortalShell
      accountName="Administrator"
      accountRole="Platform operations"
      accountColor="#157F5B"
      crumbs={['Administration', ...crumbs]}
      nav={withActive(adminNavigation, active)}
      notifications={9}
      widget={
        <>
          <Caption $onDark>{widgetLabel.toUpperCase()}</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              {widgetValue}
            </Figure>
          </div>
          <Caption $onDark>{widgetNote}</Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="royal">{eyebrow}</Eyebrow>
          <PortalTitle>{title}</PortalTitle>
          <PortalLede>{lede}</PortalLede>
        </Fill>
        {actions}
      </Row>
      {children}
    </PortalShell>
  );
}
