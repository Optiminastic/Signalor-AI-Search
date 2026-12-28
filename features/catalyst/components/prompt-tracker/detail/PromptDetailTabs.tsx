'use client'

import { TAB_FOCUS } from '@/features/catalyst/components/tab-focus'
import { BRAND } from '@/features/catalyst/constants'

export type PromptDetailTab = 'overview' | 'performance' | 'action'

interface TabDef {
  value: PromptDetailTab
  label: string
}

const TABS: TabDef[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'performance', label: 'Performance' },
  { value: 'action', label: 'Action' },
]

interface PromptDetailTabsProps {
  active: PromptDetailTab
  counts: Partial<Record<PromptDetailTab, number>>
  onChange: (tab: PromptDetailTab) => void
}

/** Underline tabs under the prompt's title. */
export function PromptDetailTabs({ active, counts, onChange }: PromptDetailTabsProps): JSX.Element {
  return (
    <div
      role="tablist"
      className="flex shrink-0 items-center gap-6 overflow-x-auto border-b border-[var(--cat-border)]"
    >
      {TABS.map(({ value, label }) => {
        const selected = value === active
        const count = counts[value]
        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(value)}
            className={`flex shrink-0 items-center gap-1.5 rounded-t-md border-b-2 px-0.5 pb-2 text-[13px] whitespace-nowrap transition-colors ${TAB_FOCUS} ${
              selected
                ? 'font-medium text-[var(--cat-ink)]'
                : 'border-transparent font-medium text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'
            }`}
            style={{ paddingTop: 6, borderColor: selected ? BRAND : undefined }}
          >
            {label}
            {count !== undefined && count > 0 && (
              <span className="rounded-full bg-[var(--cat-hover)] px-1.5 text-[10px] font-semibold tabular-nums">
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
