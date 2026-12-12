'use client'

import { BRAND } from '@/features/catalyst/constants'
import { BarChart3, Link2, Store } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'

// 'auto' (Auto Backlinks) is hidden from the tabs by product decision; its panel
// and the daily schedules behind it still exist. Add it back to TABS to show it.
export type BacklinkTab = 'profile' | 'gaps' | 'marketplace'

interface TabDef {
  value: BacklinkTab
  label: string
  icon: LucideIcon
}

const TABS: TabDef[] = [
  // Who links to you today comes first: it is free to look at and frames the rest.
  { value: 'profile', label: 'Profile', icon: BarChart3 },
  // Observed gaps: the sites AI cites where you are missing.
  { value: 'gaps', label: 'Citation Gaps', icon: Link2 },
  // Sites we can place the brand on, paid in credits, and its orders.
  { value: 'marketplace', label: 'Marketplace', icon: Store },
]

interface BacklinksTabsProps {
  active: BacklinkTab
  onChange: (tab: BacklinkTab) => void
}

export function BacklinksTabs({ active, onChange }: BacklinksTabsProps): JSX.Element {
  return (
    <div className="cat-rise mb-6 flex shrink-0 items-center gap-6 overflow-x-auto border-b border-[var(--cat-border)]">
      {TABS.map(({ value, label, icon: Icon }) => {
        const selected = value === active
        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            className={`flex items-center gap-2 border-b-2 pb-3 text-[14px] transition-colors ${
              selected
                ? 'font-semibold text-[var(--cat-ink)]'
                : 'border-transparent font-medium text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'
            }`}
            style={selected ? { borderColor: BRAND } : undefined}
          >
            <Icon size={16} style={selected ? { color: BRAND } : undefined} />
            {label}
          </button>
        )
      })}
    </div>
  )
}
