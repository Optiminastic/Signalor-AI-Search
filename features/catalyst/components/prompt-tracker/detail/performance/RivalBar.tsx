import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'
import type { OpenAnswer } from '@/features/catalyst/components/prompt-tracker/detail/performance/open-answer'
import { RivalAnswers } from '@/features/catalyst/components/prompt-tracker/detail/performance/RivalAnswers'
import type { RivalRow } from '@/features/catalyst/prompt-performance'
import { brandColor } from '@/features/catalyst/prompt-trend'

/** Bar colours too light for white numbers. */
const DARK_TEXT = new Set(['#00b894', '#f2a600', '#ee7fac'])

interface SegmentProps {
  count: number
  label: string
  /** Undefined = nobody named. */
  color?: string
}

function Segment({ count, label, color }: SegmentProps): JSX.Element | null {
  if (count === 0) return null
  const ink = color && !DARK_TEXT.has(color) ? 'text-white' : 'text-[#1a1a1a]'
  return (
    <span
      title={`${label}: ${count}`}
      className={`flex h-6 min-w-6 items-center justify-center rounded-[5px] text-[12px] font-semibold tabular-nums ${color ? ink : 'bg-[var(--cat-track)] text-[var(--cat-ink-2)]'}`}
      style={{ flexGrow: count, flexBasis: 0, background: color }}
    >
      {count}
    </span>
  )
}

interface RivalBarProps {
  row: RivalRow
  open: boolean
  onToggle: () => void
  onOpenAnswer: OpenAnswer
}

/** You against one competitor: one bar of all answers, split by who is named first. */
export function RivalBar({ row, open, onToggle, onOpenAnswer }: RivalBarProps): JSX.Element {
  return (
    <li className="border-t border-[var(--cat-border)] py-3 first:border-t-0 first:pt-0">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <h3 className="min-w-0 truncate text-[12.5px] font-medium text-[var(--cat-ink)]">
          You and {row.name}
        </h3>
        <button type="button" aria-expanded={open} onClick={onToggle} className={LINK}>
          {open ? 'Hide responses' : 'See responses'}
        </button>
      </div>
      <div
        role="img"
        aria-label={`You come first in ${row.you}, ${row.name} in ${row.rival}, neither is mentioned in ${row.neither}`}
        className="cat-fill flex gap-0.5"
      >
        <Segment count={row.you} label="You come first" color={brandColor(0)} />
        <Segment
          count={row.rival}
          label={`${row.name} comes first`}
          color={brandColor(row.brand)}
        />
        <Segment count={row.neither} label="Neither is mentioned" />
      </div>
      {open && <RivalAnswers row={row} onOpen={onOpenAnswer} />}
    </li>
  )
}
