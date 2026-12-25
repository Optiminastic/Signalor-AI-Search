import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import { ChevronDown } from '@/lib/icons'

export interface ToolbarSelectProps<T extends string> {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

/** A native select dressed as the toolbar's outline control, with a chevron. */
export function ToolbarSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: ToolbarSelectProps<T>): JSX.Element {
  return (
    <span className="relative inline-flex max-w-full">
      <select
        aria-label={label}
        value={value}
        onChange={e => onChange(e.target.value as T)}
        className={`${PLAN_OUTLINE_BUTTON} max-w-full cursor-pointer appearance-none truncate pr-8`}
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        strokeWidth={2}
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--cat-ink-3)]"
      />
    </span>
  )
}
