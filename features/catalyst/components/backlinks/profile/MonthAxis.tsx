import type { BacklinkHistoryRow } from '@/lib/api/backlinkProfile'

import { monthLabel } from './profile-format'

/** Month names under a bar chart, one per bar, sharing the bars' gap. */
export function MonthAxis({
  history,
  gap,
}: {
  history: BacklinkHistoryRow[]
  gap: string
}): JSX.Element {
  return (
    <div className={`mt-2 flex ${gap}`}>
      {history.map(h => (
        <span
          key={h.month}
          className="min-w-0 flex-1 text-center text-[11px] text-[var(--cat-ink-3)]"
        >
          {monthLabel(h.month)}
        </span>
      ))}
    </div>
  )
}
