import { RangeTabs } from '@/features/catalyst/components/prompt-tracker/detail/RangeTabs'
import type { DateFilter } from '@/features/catalyst/components/prompt-tracker/PromptDateFilter'
import type { TrendPoint } from '@/features/catalyst/prompt-trend'

export interface RangeProps {
  filter: DateFilter
  onFilterChange: (filter: DateFilter) => void
}

/** The date range, and how many answers it holds. */
export function RangeToolbar({
  filter,
  onFilterChange,
  points,
}: RangeProps & { points: TrendPoint[] }): JSX.Element {
  const answers = points.reduce((n, p) => n + p.answers.length, 0)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <RangeTabs filter={filter} onChange={onFilterChange} />
      <p className="text-[12.5px] text-[var(--cat-ink-3)] tabular-nums">
        {answers} {answers === 1 ? 'response' : 'responses'} · {points.length}{' '}
        {points.length === 1 ? 'day' : 'days'} with results
      </p>
    </div>
  )
}
