'use client'

import { longDate } from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import type { TrendPoint } from '@/features/catalyst/prompt-trend'
import { ChevronLeft, ChevronRight } from '@/lib/icons'

interface AnswerDayPickerProps {
  /** Days with answers, oldest first. */
  points: TrendPoint[]
  selected: string
  onSelect: (key: string) => void
}

const STEP =
  'flex h-8 w-9 items-center justify-center rounded-lg border border-[var(--cat-card-border)] text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] disabled:cursor-not-allowed disabled:opacity-40'

/** Older / newer buttons around a list of the days with answers. */
export function AnswerDayPicker({ points, selected, onSelect }: AnswerDayPickerProps): JSX.Element {
  const at = points.findIndex(p => p.key === selected)
  const last = points.length - 1
  const go = (i: number): void => onSelect(points[i]?.key ?? selected)
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Older response"
        className={STEP}
        disabled={at <= 0}
        onClick={() => go(at - 1)}
      >
        <ChevronLeft size={16} />
      </button>
      <select
        aria-label="Response date"
        value={selected}
        onChange={e => onSelect(e.target.value)}
        className="h-8 rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-3 text-[12.5px] font-medium text-[var(--cat-ink)]"
      >
        {[...points].reverse().map((p, i) => (
          <option key={p.key} value={p.key}>
            {longDate(p.time)}
            {i === 0 ? ' · Latest' : ''}
          </option>
        ))}
      </select>
      <button
        type="button"
        aria-label="Newer response"
        className={STEP}
        disabled={at >= last}
        onClick={() => go(at + 1)}
      >
        <ChevronRight size={16} />
      </button>
    </div>
  )
}
