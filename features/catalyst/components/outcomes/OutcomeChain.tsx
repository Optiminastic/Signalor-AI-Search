import { STAGE_LABEL, type SignalAction } from '@/features/catalyst/signals/signals-types'
import { formatValue } from '@/features/catalyst/signals/signals-view-model'

const DONE = '#16a34a'

/** Live / crawled / indexed / cited as dots: solid once reached, hollow while not. */
function StageDots({ action }: { action: SignalAction }): JSX.Element {
  return (
    <span
      className="flex items-center gap-1"
      aria-label={action.stages
        .map(s => `${STAGE_LABEL[s.key]}: ${s.at ? 'yes' : 'not yet'}`)
        .join(', ')}
    >
      {action.stages.map(s => (
        <span
          key={s.key}
          title={`${STAGE_LABEL[s.key]}${s.at ? '' : ' (not yet)'}`}
          className={`size-2 rounded-full ${s.at ? '' : 'border border-[var(--cat-control-border)]'}`}
          style={s.at ? { background: DONE } : undefined}
        />
      ))}
    </span>
  )
}

function Metric({
  value,
  unit,
  money,
}: {
  value: number | null
  unit: string
  money?: boolean
}): JSX.Element {
  const unknown = value === null
  return (
    <span
      title={unknown ? `${unit}: not measured yet` : undefined}
      className={unknown ? 'text-[var(--cat-ink-3)]' : 'text-[var(--cat-ink)]'}
    >
      <span className="font-medium tabular-nums">{formatValue(value, money)}</span>
      {!money && <span className="ml-0.5 text-[var(--cat-ink-3)]">{unit}</span>}
    </span>
  )
}

/** One line: stage dots, then visits, orders and revenue ("-" when not measured). */
export function OutcomeChain({ action }: { action: SignalAction }): JSX.Element {
  const t = action.traffic
  return (
    <span className="flex items-center gap-3 text-[12.5px]">
      <StageDots action={action} />
      <Metric value={t.visits} unit="visits" />
      <Metric value={t.orders} unit="orders" />
      <Metric value={t.revenue} unit="revenue" money />
    </span>
  )
}
