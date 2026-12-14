/** Currency and number formatting. One place, so figures never drift. */

const usd0 = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/** $85,000 */
export function money(value: number): string {
  return usd0.format(value);
}

/** $1.28M / $842K / $8,400 — for dense dashboards only. */
export function moneyCompact(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (Math.abs(value) >= 1_000) return `$${Math.round(value / 1_000)}K`;
  return money(value);
}

/** +$16,000 / −$500 — signed, with a true minus sign. */
export function signedMoney(value: number): string {
  const formatted = money(Math.abs(value));
  return value < 0 ? `−${formatted}` : `+${formatted}`;
}

/** 64% */
export function percent(value: number, digits = 0): string {
  return `${value.toFixed(digits)}%`;
}

export function ratio(part: number, whole: number): number {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}
