'use client'

interface SegmentedProps<T extends string> {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  label: string
}

/** A small segmented control in the dashboard's track style. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: SegmentedProps<T>): JSX.Element {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex shrink-0 gap-0.5 rounded-md bg-[var(--cat-track)] p-[3px]"
    >
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={`rounded-sm px-3 py-[5px] text-xs font-medium transition-colors ${
            o.value === value
              ? 'bg-[var(--cat-card)] font-semibold text-[var(--cat-ink)] shadow-sm'
              : 'text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
