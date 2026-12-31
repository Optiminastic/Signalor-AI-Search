import {
  IconBugFilled,
  IconChessFilled,
  IconCoinPoundFilled,
  IconEyeFilled,
  IconMessageFilled,
  IconRosetteDiscountCheckFilled,
  type TablerIcon,
} from '@tabler/icons-react'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { PromptFilterRow } from '@/features/catalyst/components/prompt-tracker/PromptFilterRow'
import { PromptTable } from '@/features/catalyst/components/prompt-tracker/PromptTable'
import { NO_FILTERS } from '@/features/catalyst/prompt-list-filters'
import { Plus } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { SAMPLE_TRACKED } from './dashboard/dashboard-data'
import { DashPageHeader } from './dashboard/DashPageHeader'

/** The Signals page's tabs, as the dashboard orders them. Prompts is the open one. */
const SIGNAL_TABS: readonly { label: string; icon: TablerIcon }[] = [
  { label: 'Prompts', icon: IconMessageFilled },
  { label: 'Visibility', icon: IconEyeFilled },
  { label: 'Website', icon: IconBugFilled },
  { label: 'Brand', icon: IconRosetteDiscountCheckFilled },
  { label: 'Competitors', icon: IconChessFilled },
  { label: 'Outcomes', icon: IconCoinPoundFilled },
]

function nothing(): void {
  // The showcase is a picture of the dashboard: its controls do nothing.
}

function SignalTabs(): JSX.Element {
  return (
    <div className="flex shrink-0 items-center gap-1 overflow-hidden border-b border-[var(--cat-border)]">
      {SIGNAL_TABS.map(({ label, icon: Icon }, index) => (
        <span
          key={label}
          className={cn(
            '-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-[13px] font-medium',
            index === 0
              ? 'border-primary text-[var(--cat-ink)]'
              : 'border-transparent text-[var(--cat-ink-2)]',
          )}
        >
          <Icon size={15} />
          {label}
        </span>
      ))}
    </div>
  )
}

/** The dashboard's Prompt Tracker, built from its own table and filled with example prompts. */
export function PromptsView(): JSX.Element {
  return (
    <div className="flex flex-col">
      <SignalTabs />
      <div className="mt-4 mb-4">
        <DashPageHeader
          title="Prompt Tracker"
          text="Watch how AI engines answer the prompts that matter to your category"
        />
      </div>
      <div className="cat-card-edge @container rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
        <PromptFilterRow
          filters={NO_FILTERS}
          onChange={nothing}
          showFilters
          action={<PrimaryButton icon={Plus}>New prompt</PrimaryButton>}
        />
        <PromptTable
          prompts={SAMPLE_TRACKED}
          busyId={null}
          onRecheck={nothing}
          onRemove={nothing}
          onOpen={nothing}
        />
      </div>
    </div>
  )
}
