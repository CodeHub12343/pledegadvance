'use client';

import styled, { css } from 'styled-components';

const controlBase = css<{ $invalid?: boolean; $onDark?: boolean }>`
  width: 100%;
  min-height: 48px;
  padding: 13px 15px;
  font-family: ${({ theme }) => theme.font.body};
  font-size: ${({ theme }) => theme.fontSize.base};
  color: ${({ theme, $onDark }) => ($onDark ? theme.color.onDark : theme.color.ink)};
  background: ${({ theme, $onDark }) => ($onDark ? theme.color.midnight : theme.color.surface)};
  border: 1.5px solid
    ${({ theme, $invalid, $onDark }) =>
      $invalid ? theme.color.danger : $onDark ? theme.color.midnight300 : '#D6D0C6'};
  border-radius: ${({ theme }) => theme.radii.md};
  transition:
    border-color ${({ theme }) => theme.motion.fast},
    box-shadow ${({ theme }) => theme.motion.fast};

  &::placeholder {
    color: ${({ theme, $onDark }) => ($onDark ? theme.color.onDarkSubtle : theme.color.inkSubtle)};
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.color.royal700};
    box-shadow: ${({ theme }) => theme.shadows.focus};
  }

  &:disabled {
    background: ${({ theme }) => theme.color.surfaceSunken};
    color: ${({ theme }) => theme.color.inkDisabled};
    cursor: not-allowed;
  }
`;

export const Input = styled.input<{ $invalid?: boolean; $onDark?: boolean; $emphasis?: boolean }>`
  ${controlBase};
  font-variant-numeric: tabular-nums;
  ${({ $emphasis, theme }) =>
    $emphasis &&
    css`
      font-size: ${theme.fontSize.lg};
      font-weight: ${theme.fontWeight.bold};
      border-color: ${theme.color.royal700};
    `}
`;

export const SearchInput = styled.input<{ $onDark?: boolean }>`
  ${controlBase};
  min-height: 44px;
  padding: 11px 16px;
  font-size: ${({ theme }) => theme.fontSize.xs};
  border-radius: ${({ theme }) => theme.radii.pill};
  border-width: 1px;
  background: ${({ theme, $onDark }) => ($onDark ? theme.color.midnight : theme.color.canvas)};
  border-color: ${({ theme, $onDark }) =>
    $onDark ? theme.color.midnight300 : theme.color.lineStrong};
`;

export const Select = styled.select<{ $onDark?: boolean }>`
  ${controlBase};
  appearance: none;
  background-image: linear-gradient(45deg, transparent 50%, currentColor 50%),
    linear-gradient(135deg, currentColor 50%, transparent 50%);
  background-position:
    calc(100% - 20px) calc(50% + 2px),
    calc(100% - 15px) calc(50% + 2px);
  background-size:
    5px 5px,
    5px 5px;
  background-repeat: no-repeat;
  padding-right: 42px;
`;

export const Textarea = styled.textarea<{ $invalid?: boolean }>`
  ${controlBase};
  min-height: 112px;
  resize: vertical;
  line-height: ${({ theme }) => theme.lineHeight.snug};
`;

export const Field = styled.div`
  min-width: 0;
`;

export const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: ${({ theme }) => theme.space[4]};
`;

export const Hint = styled.p<{ $tone?: 'muted' | 'danger' }>`
  margin-top: ${({ theme }) => theme.space[2]};
  font-size: ${({ theme }) => theme.fontSize.xxs};
  line-height: ${({ theme }) => theme.lineHeight.snug};
  color: ${({ theme, $tone = 'muted' }) =>
    $tone === 'danger' ? theme.color.danger : theme.color.inkSubtle};
`;

export const CheckboxRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space[3]};
  align-items: flex-start;

  input[type='checkbox'] {
    flex: 0 0 auto;
    width: 20px;
    height: 20px;
    margin-top: 2px;
    accent-color: ${({ theme }) => theme.color.royal700};
  }

  label {
    font-size: ${({ theme }) => theme.fontSize.xs};
    line-height: ${({ theme }) => theme.lineHeight.snug};
    color: ${({ theme }) => theme.color.inkMuted};
  }
`;

/** Document upload target. Keyboard reachable via the inner button. */
export const Dropzone = styled.div`
  border: 1.5px dashed #d6d0c6;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.color.canvas};
  padding: ${({ theme }) => theme.space[6]};
  text-align: center;
  transition: border-color ${({ theme }) => theme.motion.fast};

  &:hover {
    border-color: ${({ theme }) => theme.color.violet200};
  }
`;

export const DropzoneTitle = styled.div`
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  color: ${({ theme }) => theme.color.ink};
`;

export const FormActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[3]};
  align-items: center;
  margin-top: ${({ theme }) => theme.space[6]};
`;
