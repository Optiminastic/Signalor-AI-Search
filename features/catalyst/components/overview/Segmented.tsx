interface SegmentedOption<T extends string | number> {
  value: T
  label: string
}

interface SegmentedProps<T extends string | number> {
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Accessible name for the group. */
  label: string
}

/** A pill group on a soft track; the chosen option sits on a white pill. */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: SegmentedProps<T>): JSX.Element {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex rounded-lg bg-[var(--cat-track)] p-1"
    >
      {options.map(option => {
        const on = option.value === value
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(option.value)}
            className={`h-7 rounded-md px-3 text-[12.5px] font-medium transition-colors ${
              on
                ? 'bg-[var(--cat-card)] text-[var(--cat-ink)] shadow-sm ring-1 ring-[var(--cat-border)]'
                : 'text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
