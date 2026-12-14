'use client';

import type { CSSProperties, ReactNode } from 'react';
import styled, { css } from 'styled-components';

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

export const Th = styled.th<{ $align?: 'left' | 'right' }>`
  text-align: ${({ $align = 'left' }) => $align};
  font-size: ${({ theme }) => theme.fontSize.nano};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.color.inkSubtle};
  padding: 0 ${({ theme }) => theme.space[3]} ${({ theme }) => theme.space[3]} 0;
  white-space: nowrap;

  &:last-child {
    padding-right: 0;
  }
`;

export const Td = styled.td<{
  $align?: 'left' | 'right';
  $tone?: 'ink' | 'muted' | 'royal' | 'gold' | 'success' | 'danger';
  $strong?: boolean;
  $numeric?: boolean;
  $mono?: boolean;
}>`
  text-align: ${({ $align = 'left' }) => $align};
  font-size: ${({ theme, $mono }) => ($mono ? theme.fontSize.xxs : theme.fontSize.sm)};
  font-family: ${({ theme, $mono }) => ($mono ? theme.font.mono : theme.font.body)};
  font-weight: ${({ theme, $strong }) =>
    $strong ? theme.fontWeight.bold : theme.fontWeight.regular};
  font-variant-numeric: ${({ $numeric }) => ($numeric ? 'tabular-nums' : 'normal')};
  color: ${({ theme, $tone = 'ink' }) =>
    ({
      ink: theme.color.ink,
      muted: theme.color.inkSubtle,
      royal: theme.color.royal700,
      gold: theme.color.gold700,
      success: theme.color.success,
      danger: theme.color.danger,
    })[$tone]};
  padding: ${({ theme }) => `${theme.space[3]} ${theme.space[3]} ${theme.space[3]} 0`};
  border-top: 1px solid ${({ theme }) => theme.color.lineSoft};
  vertical-align: middle;

  &:last-child {
    padding-right: 0;
  }
`;

export const TableFoot = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[3]};
  align-items: center;
  justify-content: space-between;
  margin-top: ${({ theme }) => theme.space[5]};
  padding-top: ${({ theme }) => theme.space[4]};
  border-top: 1px solid ${({ theme }) => theme.color.lineSoft};
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: ${({ theme }) => theme.color.inkSubtle};
`;

export const PageButtons = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space[2]};
`;

/* ------------------------------------------------------------------ */
/* Responsive data table                                               */
/* ------------------------------------------------------------------ */

/** Escapes a header string for use inside a CSS `content: '...'`. */
function cssString(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

type WrapProps = { $min: string; $labels: string[]; $onDark?: boolean };

/**
 * Card mode: the head row is dropped and each cell carries its column name,
 * generated from the labels this table was given, so the markup stays a
 * real table and no cell needs an attribute of its own.
 */
const cardMode = css<WrapProps>`
  table,
  tbody,
  tr,
  td {
    display: block;
    width: 100%;
    box-sizing: border-box;
  }

  thead {
    display: none;
  }

  tbody > tr {
    border: 1px solid
      ${({ theme, $onDark }) => ($onDark ? theme.color.midnight400 : theme.color.line)};
    border-radius: ${({ theme }) => theme.radii.md};
    background: ${({ theme, $onDark }) =>
      $onDark ? theme.color.midnight700 : theme.color.surface};
    padding: ${({ theme }) => `${theme.space[2]} ${theme.space[4]}`};
  }

  tbody > tr + tr {
    margin-top: ${({ theme }) => theme.space[2]};
  }

  td {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: ${({ theme }) => theme.space[4]};
    text-align: left;
    padding: ${({ theme }) => `${theme.space[2]} 0`};
    border-top: 0;
  }

  td + td {
    border-top: 1px solid
      ${({ theme, $onDark }) => ($onDark ? theme.color.midnight600 : theme.color.lineSoft)};
  }

  /* the column name, from the labels this table was given */
  td::before {
    flex: 0 0 auto;
    font-size: ${({ theme }) => theme.fontSize.nano};
    font-weight: ${({ theme }) => theme.fontWeight.bold};
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: ${({ theme, $onDark }) =>
      $onDark ? theme.color.onDarkSubtle : theme.color.inkSubtle};
  }

  ${({ $labels }) =>
    $labels.map(
      (label, i) => css`
        td:nth-child(${i + 1})::before {
          content: '${cssString(label)}';
        }
      `,
    )}

  /* empty states and other spanning cells keep no label */
  td[colspan]::before {
    content: none;
  }
  td[colspan] {
    justify-content: flex-start;
  }
`;

/** Holds the width the table is measured against. */
const TableWrap = styled.div`
  container: datatable / inline-size;
`;

/*
 * A six-column table cannot be made to fit a phone, and scrolling it
 * sideways hides half the data behind a gesture nothing announces — so
 * below md a row is always a record card.
 *
 * Between md and the desktop sidebar there is a band where the table is
 * narrower than the screen but still wider than the column it sits in: a
 * 740px table in the 623px a 768px tablet leaves cut Amount and Status
 * off. The container query asks the actual space rather than the screen,
 * so each table switches to cards exactly when it stops fitting. Where
 * container queries are unsupported the md rule stands and the table
 * scrolls within its card, as it did before.
 */
const TableInner = styled.div<WrapProps>`
  ${({ theme }) => theme.media.belowMd} {
    ${cardMode}
  }

  ${({ theme }) => theme.media.md} {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;

    > table {
      min-width: ${({ $min }) => $min};
    }
  }

  @container datatable (max-width: ${({ $min }) => Math.max(parseInt($min, 10) - 1, 0)}px) {
    overflow-x: visible;

    > table {
      min-width: 0;
    }

    ${cardMode}
  }

  /*
   * A card 600px wide holding one value per line wastes most of itself.
   * Where the card has room but the table still does not, each record
   * becomes a tile of labelled values instead of a column of lines.
   */
  @container datatable (min-width: 520px) and (max-width: ${({ $min }) =>
    Math.max(parseInt($min, 10) - 1, 0)}px) {
    tbody > tr {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: ${({ theme }) => `${theme.space[4]} ${theme.space[6]}`};
      padding: ${({ theme }) => theme.space[5]};
    }

    td {
      display: block;
      padding: 0;
      border-top: 0;
    }

    td::before {
      display: block;
      margin-bottom: 3px;
    }

    td[colspan] {
      grid-column: 1 / -1;
    }
  }
`;

/**
 * A table that becomes a list of record cards below `md`.
 *
 * `labels` must match the head row, in order — they become the per-cell
 * column names on mobile. `min` is the desktop minimum width the table
 * scrolls within its card, as `ScrollX` used to provide.
 */
export function DataTable({
  labels,
  min = '720px',
  onDark,
  children,
  className,
  style,
}: {
  labels: string[];
  min?: string;
  onDark?: boolean;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <TableWrap className={className} style={style}>
      <TableInner $labels={labels} $min={min} $onDark={onDark}>
        {children}
      </TableInner>
    </TableWrap>
  );
}
