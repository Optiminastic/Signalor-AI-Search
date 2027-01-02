import type { FixView, FixViewKey } from '@/features/catalyst/fix-views'

interface Props {
  views: FixView[]
  current: FixViewKey | undefined
  onPick: (key: FixViewKey) => void
}

/** The row of buttons above the fixes: one kind at a time, with how many there are. */
export function PhoneFixViews({ views, current, onPick }: Props): JSX.Element | null {
  if (views.length < 2) return null
  return (
    <div role="group" aria-label="Kind of problem" className="mx-3.5 mb-3.5 flex flex-wrap gap-1.5">
      {views.map(({ key, label, count }) => (
        <button
          key={key}
          type="button"
          aria-pressed={key === current}
          onClick={() => onPick(key)}
          className="flex h-11 flex-auto items-center justify-center gap-1 rounded-full border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-2.5 text-[14.5px] font-medium text-[var(--cat-ink-2)] aria-pressed:border-transparent aria-pressed:bg-[#c13b2f] aria-pressed:text-white"
        >
          {label}
          <span className="font-semibold tabular-nums">{count}</span>
        </button>
      ))}
    </div>
  )
}
