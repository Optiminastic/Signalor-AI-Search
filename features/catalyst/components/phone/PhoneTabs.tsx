'use client'

import { PHONE_TABS, type PhoneTab } from '@/features/catalyst/phone-score'
import { cn } from '@/lib/utils'

const LABELS: Record<PhoneTab, string> = {
  score: 'Score',
  competitors: 'Competitors',
  fix: 'Fix',
}

interface PhoneTabsProps {
  current: PhoneTab
  /** How many problems the site has; left out while it isn't known. */
  problems?: number
  onPick: (tab: PhoneTab) => void
}

/** The three parts of the phone dashboard. */
export function PhoneTabs({ current, problems, onPick }: PhoneTabsProps): JSX.Element {
  return (
    <div
      role="group"
      aria-label="Dashboard"
      className="bg-primary/15 mx-3.5 mb-4 flex rounded-2xl p-1"
    >
      {PHONE_TABS.map(tab => (
        <button
          key={tab}
          type="button"
          aria-pressed={tab === current}
          onClick={() => onPick(tab)}
          className={cn(
            'h-11 flex-1 rounded-xl text-[14.5px] font-medium',
            tab === current
              ? 'bg-[var(--cat-card)] font-semibold shadow-sm'
              : 'text-[var(--cat-ink-2)]',
          )}
        >
          {LABELS[tab]}
          {tab === 'fix' && problems ? ` (${problems})` : ''}
        </button>
      ))}
    </div>
  )
}
