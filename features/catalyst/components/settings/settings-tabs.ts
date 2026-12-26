import { BarChart3, Coins, LayoutGrid, Receipt, User, type LucideIcon } from '@/lib/icons'

export interface SettingsTab {
  label: string
  href: string
  Icon: LucideIcon
}

/** The Settings sections, in menu order. Brand pages live under Brands. */
export const SETTINGS_TABS: SettingsTab[] = [
  { label: 'Account', href: '/settings/account', Icon: User },
  { label: 'Plan & usage', href: '/settings/usage', Icon: BarChart3 },
  { label: 'Billing', href: '/settings/billing', Icon: Receipt },
  { label: 'Credits', href: '/settings/credits', Icon: Coins },
  { label: 'Brands', href: '/settings/brands', Icon: LayoutGrid },
]

/** Settings home for one brand; `section` is '' (profile), 'analytics' or 'general'. */
export function brandSettingsPath(orgSlug: string, section = ''): string {
  return `/settings/brands/${orgSlug}${section ? `/${section}` : ''}`
}
