'use client';

import { useEffect, type ReactNode } from 'react';
import styled from 'styled-components';
import { IconButton } from './Button';

const Scrim = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(14, 11, 22, 0.55);
  z-index: ${({ theme }) => theme.zIndex.drawer};
`;

const Panel = styled.div<{ $variant: 'drawer' | 'modal' }>`
  position: fixed;
  z-index: ${({ theme }) => theme.zIndex.modal};
  background: ${({ theme }) => theme.color.surface};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  overflow-y: auto;
  box-sizing: border-box;

  ${({ $variant, theme }) =>
    $variant === 'drawer'
      ? `
        inset: 0 0 0 auto;
        width: min(460px, 100%);
        padding: ${theme.space[8]};
      `
      : `
        inset: auto 50% auto auto;
        top: 50%;
        right: 50%;
        transform: translate(50%, -50%);
        width: min(520px, calc(100% - 32px));
        max-height: calc(100% - 48px);
        border-radius: ${theme.radii.xl};
        padding: ${theme.space[8]};
      `}
`;

const Head = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[4]};
  margin-bottom: ${({ theme }) => theme.space[5]};
`;

const Title = styled.h2`
  font-size: ${({ theme }) => theme.fontSize.xl};
  line-height: ${({ theme }) => theme.lineHeight.heading};
`;

/**
 * Drawer (side) or modal (centred) overlay. Closes on Escape and on scrim
 * click; the caller owns the open state.
 */
export function Overlay({
  open,
  onClose,
  title,
  variant = 'drawer',
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  variant?: 'drawer' | 'modal';
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <Scrim onClick={onClose} aria-hidden="true" />
      <Panel $variant={variant} role="dialog" aria-modal="true" aria-label={title}>
        <Head>
          <Title>{title}</Title>
          <IconButton type="button" aria-label="Close" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </IconButton>
        </Head>
        {children}
        {footer ? <div style={{ marginTop: 24 }}>{footer}</div> : null}
      </Panel>
    </>
  );
}

/** Static drawer, drawn in place for design review rather than overlaid. */
export const InlineDrawer = styled.div`
  background: ${({ theme }) => theme.color.surface};
  border: 1px solid ${({ theme }) => theme.color.line};
  border-radius: ${({ theme }) => theme.radii.xl};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  padding: ${({ theme }) => theme.space[7]};
`;
