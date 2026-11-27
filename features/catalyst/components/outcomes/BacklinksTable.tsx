import { ResultPill } from '@/features/catalyst/components/outcomes/ResultPill'
import { PLAN_TD, PLAN_TH } from '@/features/catalyst/components/plan/plan-styles'
import type { SignalAction, Traffic } from '@/features/catalyst/signals/signals-types'
import { formatValue, shortDay } from '@/features/catalyst/signals/signals-view-model'

const NUMBERS: { label: string; key: keyof Traffic; money?: boolean }[] = [
  { label: 'Clicks', key: 'clicks' },
  { label: 'Visits', key: 'visits' },
  { label: 'Add to cart', key: 'carts' },
  { label: 'Orders', key: 'orders' },
  { label: 'Revenue', key: 'revenue', money: true },
]

function Row({
  action,
  onOpen,
}: {
  action: SignalAction
  onOpen: (id: string) => void
}): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-card-border)] hover:bg-[var(--cat-hover)]/40">
      <td className={`${PLAN_TD} font-medium`}>{action.placedOn}</td>
      <td className={`${PLAN_TD} max-w-0`}>
        <button
          type="button"
          onClick={() => onOpen(action.id)}
          className="block w-full truncate text-left hover:underline"
          title={action.title}
        >
          {action.title}
        </button>
      </td>
      <td className={`${PLAN_TD} text-[var(--cat-ink-2)] tabular-nums`}>{shortDay(action.at)}</td>
      {NUMBERS.map(n => (
        <td
          key={n.key}
          className={`${PLAN_TD} text-right tabular-nums ${n.key === 'revenue' ? 'font-semibold' : ''}`}
        >
          {formatValue(action.traffic[n.key], n.money)}
        </td>
      ))}
      <td className={PLAN_TD}>
        <ResultPill result={action.result} />
      </td>
    </tr>
  )
}

/** One row per backlink: where it was placed and what it earned. */
export function BacklinksTable({
  rows,
  onOpen,
}: {
  rows: SignalAction[]
  onOpen: (id: string) => void
}): JSX.Element {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1040px] table-fixed">
        <thead>
          <tr>
            <th className={`${PLAN_TH} w-[170px]`}>Placed on</th>
            <th className={PLAN_TH}>Article</th>
            <th className={`${PLAN_TH} w-[76px]`}>Date</th>
            {NUMBERS.map(n => (
              <th key={n.key} className={`${PLAN_TH} w-[92px] text-right`}>
                {n.label}
              </th>
            ))}
            <th className={`${PLAN_TH} w-[104px]`}>Result</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(a => (
            <Row key={a.id} action={a} onOpen={onOpen} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
