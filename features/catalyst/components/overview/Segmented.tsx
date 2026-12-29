interface SegmentedOption<T extends string | number> {
  value: T
  label: string
  /** Optional count shown in a small badge after the label. */
  count?: number
}

interface SegmentedProps<T extends string | number> {
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Accessible name for the group. */
  label: string
}

interface OptionButtonProps<T extends string | number> {
  option: SegmentedOption<T>
  on: boolean
  onSelect: () => void
}

function OptionButton<T extends string | number>({
  option,
  on,
  onSelect,
}: OptionButtonProps<T>): JSX.Element {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onSelect}
      className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-3 text-[12.5px] font-medium transition-colors outline-none focus-visible:text-[var(--cat-ink)] focus-visible:underline ${
        on
          ? 'bg-[var(--cat-card)] text-[var(--cat-ink)] shadow-sm ring-1 ring-[var(--cat-border)]'
          : 'text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'
      }`}
    >
      {option.label}
      {option.count !== undefined && (
        <span
          className={`min-w-[18px] rounded-full px-1.5 text-center text-[11px] leading-[18px] tabular-nums ${
            on
              ? 'bg-[var(--cat-ink)] text-[var(--cat-card)]'
              : 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]'
          }`}
        >
          {option.count}
        </span>
      )}
    </button>
  )
}

/** A pill group on a soft track; the chosen option sits on a white pill. Scrolls sideways when too wide. */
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
      className="inline-flex max-w-full overflow-x-auto rounded-lg bg-[var(--cat-track)] p-1 [scrollbar-width:none]"
    >
      {options.map(option => {
        const on = option.value === value
        return (
          <OptionButton
            key={String(option.value)}
            option={option}
            on={on}
            onSelect={() => onChange(option.value)}
          />
        )
      })}
    </div>
  )
}
