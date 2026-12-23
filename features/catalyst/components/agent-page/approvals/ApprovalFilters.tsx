import type { ApprovalFilter, FilterOption } from '@/features/catalyst/approval-filters'

interface ApprovalFiltersProps {
  options: FilterOption[]
  value: ApprovalFilter
  onChange: (filter: ApprovalFilter) => void
}

const CHIP =
  'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'
const ON = 'border-[var(--cat-ink)] bg-[var(--cat-ink)] text-[var(--cat-card)]'
const OFF =
  'border-[var(--cat-border)] bg-[var(--cat-card)] text-[var(--cat-ink-2)] hover:border-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'

/** Type filters for the Approvals list; hidden when there is only one type to show. */
export function ApprovalFilters({
  options,
  value,
  onChange,
}: ApprovalFiltersProps): JSX.Element | null {
  if (options.length === 0) return null
  return (
    <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-1.5">
      {options.map(option => {
        const on = option.key === value
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(option.key)}
            className={`${CHIP} ${on ? ON : OFF}`}
          >
            {option.label}
            <span className={`tabular-nums ${on ? 'opacity-70' : 'text-[var(--cat-ink-3)]'}`}>
              {option.count}
            </span>
          </button>
        )
      })}
    </div>
  )
}
