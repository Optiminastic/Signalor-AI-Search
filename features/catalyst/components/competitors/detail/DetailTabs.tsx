import {
  DETAIL_TABS,
  type DetailTab,
} from '@/features/catalyst/components/competitors/detail/detail-tabs'
import { TAB_FOCUS } from '@/features/catalyst/components/tab-focus'
import { BRAND } from '@/features/catalyst/constants'

interface DetailTabsProps {
  active: DetailTab
  onChange: (tab: DetailTab) => void
}

/** Underline tabs, like a prompt's page. */
export function DetailTabs({ active, onChange }: DetailTabsProps): JSX.Element {
  return (
    <div
      role="tablist"
      className="flex shrink-0 items-center gap-6 overflow-x-auto border-b border-[var(--cat-border)] [scrollbar-width:none]"
    >
      {DETAIL_TABS.map(({ value, label }) => {
        const selected = value === active
        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(value)}
            className={`shrink-0 rounded-t-md border-b-2 px-0.5 pt-1.5 pb-2 text-[13px] font-medium whitespace-nowrap transition-colors ${TAB_FOCUS} ${
              selected
                ? 'text-[var(--cat-ink)]'
                : 'border-transparent text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'
            }`}
            style={{ borderColor: selected ? BRAND : undefined }}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
