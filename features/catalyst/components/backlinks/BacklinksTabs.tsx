'use client'

import Link from 'next/link'

import { TAB_FOCUS } from '@/features/catalyst/components/tab-focus'
import { BRAND } from '@/features/catalyst/constants'
import { BarChart3, FileText, Gift, Globe, Link2, Quote, Store } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'

import type { BacklinkTab } from './explorer/backlink-nav'
import type { BacklinkNav } from './explorer/useBacklinkNav'

// 'auto' (Auto Backlinks) is hidden by product decision; its panel and the daily
// schedules behind it still exist.
const TABS: { value: BacklinkTab; label: string; icon: LucideIcon }[] = [
  { value: 'overview', label: 'Overview', icon: BarChart3 },
  { value: 'backlinks', label: 'Backlinks', icon: Link2 },
  { value: 'marketplace', label: 'Marketplace', icon: Store },
  { value: 'anchors', label: 'Anchors', icon: Quote },
  { value: 'domains', label: 'Referring domains', icon: Globe },
  { value: 'pages', label: 'Indexed pages', icon: FileText },
  { value: 'gaps', label: 'Citation Gaps', icon: Link2 },
  { value: 'free-kit', label: 'Free kit', icon: Gift },
]

/** The Backlinks tabs, as links: switching tab keeps the chosen domain, drops filters. */
export function BacklinksTabs({ nav }: { nav: BacklinkNav }): JSX.Element {
  return (
    <nav
      aria-label="Backlinks sections"
      className="cat-rise mb-6 flex shrink-0 items-center gap-6 overflow-x-auto border-b border-[var(--cat-border)]"
    >
      {TABS.map(({ value, label, icon: Icon }) => {
        const selected = value === nav.tab
        return (
          <Link
            key={value}
            href={nav.href({ tab: value, filters: {} })}
            scroll={false}
            aria-current={selected ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-2 ${TAB_FOCUS} border-b-2 pb-3 text-[14px] whitespace-nowrap transition-colors ${
              selected
                ? 'font-semibold text-[var(--cat-ink)]'
                : 'border-transparent font-medium text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'
            }`}
            style={selected ? { borderColor: BRAND } : undefined}
          >
            <Icon size={16} style={selected ? { color: BRAND } : undefined} />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
