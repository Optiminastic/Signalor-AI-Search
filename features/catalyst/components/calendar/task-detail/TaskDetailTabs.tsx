import { TAB_FOCUS } from '@/features/catalyst/components/tab-focus'

export type DetailTab = 'details' | 'activity' | 'history'

const TABS: { value: DetailTab; label: string }[] = [
  { value: 'details', label: 'Details' },
  { value: 'activity', label: 'Activity' },
  { value: 'history', label: 'History' },
]

interface TaskDetailTabsProps {
  value: DetailTab
  onChange: (tab: DetailTab) => void
}

/** Details / Activity / History, underlined in the brand colour. */
export function TaskDetailTabs({ value, onChange }: TaskDetailTabsProps): JSX.Element {
  return (
    <div
      role="tablist"
      aria-label="Task sections"
      className="flex gap-1 border-b border-[var(--cat-border)]"
    >
      {TABS.map(tab => {
        const on = tab.value === value
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(tab.value)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-[14px] font-medium transition-colors ${TAB_FOCUS} ${
              on
                ? 'border-[#e04a3d] text-[#e04a3d]'
                : 'border-transparent text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
