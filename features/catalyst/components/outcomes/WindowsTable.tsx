import { OUTCOME_WINDOWS, type WindowRow } from '@/features/catalyst/signals/signals-types'
import { formatValue } from '@/features/catalyst/signals/signals-view-model'

const CELL = 'px-3 py-2 text-right text-[12.5px] tabular-nums'

/** Green when up on the baseline, red when down, muted when there's nothing to compare. */
function tone(value: number | null, baseline: number | null): string {
  if (value === null || baseline === null) return 'text-[var(--cat-ink-3)]'
  if (value > baseline) return 'font-medium text-[#15803d] dark:text-[#4ade80]'
  if (value < baseline) return 'font-medium text-[#c13b2f] dark:text-[#f87171]'
  return 'text-[var(--cat-ink)]'
}

/** Each signal before the action and 7 / 14 / 30 / 90 days after it ("-" = not yet or not measured). */
export function WindowsTable({ rows }: { rows: WindowRow[] }): JSX.Element {
  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--cat-card-border)]">
      <table className="w-full min-w-[420px]">
        <thead>
          <tr className="bg-[var(--cat-hover)]/50 text-[11.5px] text-[var(--cat-ink-3)]">
            <th className="px-3 py-2 text-left font-medium">Signal</th>
            <th className="px-3 py-2 text-right font-medium">Before</th>
            {OUTCOME_WINDOWS.map(w => (
              <th key={w} className="px-3 py-2 text-right font-medium">
                {w}d
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.signal} className="border-t border-[var(--cat-card-border)]">
              <td className="px-3 py-2 text-[12.5px] text-[var(--cat-ink-2)]">{r.signal}</td>
              <td className={`${CELL} text-[var(--cat-ink)]`}>{formatValue(r.baseline)}</td>
              {OUTCOME_WINDOWS.map(w => (
                <td key={w} className={`${CELL} ${tone(r.after[w], r.baseline)}`}>
                  {formatValue(r.after[w])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
