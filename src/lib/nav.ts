import type { NavGroup } from '@/components/portal/PortalShell';

/** Marks the matching item active, by label, without mutating the source. */
export function withActive(nav: NavGroup[], activeLabel: string): NavGroup[] {
  return nav.map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item, active: item.label === activeLabel })),
  }));
}
