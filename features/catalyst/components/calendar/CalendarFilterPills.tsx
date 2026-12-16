import type { EventFilterOption } from '@/features/catalyst/calendar/calendar-view-model'

const FOCUS = 'focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'

interface FilterPillsProps {
  options: EventFilterOption[]
  value: string
  onChange: (value: string) => void
}

/** All Events / each task type / Archived, each with its count. */
export function FilterPills({ options, value, onChange }: FilterPillsProps): JSX.Element {
  return (
    <div role="radiogroup" aria-label="Filter events" className="flex flex-wrap items-center gap-2">
      {options.map(option => {
        const on = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(option.value)}
            className={`inline-flex h-[34px] items-center gap-2 rounded-xl px-3 text-[13px] font-medium transition-colors ${FOCUS} ${
              on
                ? 'bg-[#e04a3d]/10 text-[#e04a3d]'
                : 'border border-[var(--cat-card-border)] bg-[var(--cat-card)] text-[var(--cat-ink)] hover:bg-[var(--cat-hover)]'
            }`}
          >
            {option.label}
            {option.count > 0 && (
              <span className={`text-[12px] ${on ? 'text-[#e04a3d]' : 'text-[var(--cat-ink-3)]'}`}>
                {option.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
