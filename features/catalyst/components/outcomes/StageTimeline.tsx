import { STAGE_LABEL, type SignalAction } from '@/features/catalyst/signals/signals-types'
import { formatValue, shortDay } from '@/features/catalyst/signals/signals-view-model'

interface TimelineItem {
  label: string
  when: string
  detail?: string
  done: boolean
}

/** Taken, then each stage, then what it sent; unreached stages say "Not yet". */
function items(a: SignalAction): TimelineItem[] {
  const stages = a.stages.map(s => ({
    label: STAGE_LABEL[s.key],
    when: s.at ? shortDay(s.at) : 'Not yet',
    detail: s.detail,
    done: s.at !== null,
  }))
  const t = a.traffic
  const sent =
    t.visits === null
      ? 'Not measured'
      : `${formatValue(t.visits)} visits · ${formatValue(t.orders)} orders · ${formatValue(t.revenue, true)}`
  return [
    { label: 'Action taken', when: shortDay(a.at), done: true },
    ...stages,
    { label: 'Traffic & revenue', when: sent, done: t.visits !== null && t.visits > 0 },
  ]
}

/** The action's outcome chain as a vertical timeline with dates. */
export function StageTimeline({ action }: { action: SignalAction }): JSX.Element {
  return (
    <ol className="flex flex-col">
      {items(action).map((item, i, all) => (
        <li key={item.label} className="relative flex gap-3 pb-4 last:pb-0">
          {i < all.length - 1 && (
            <span
              aria-hidden
              className="absolute top-3 left-[5px] h-full w-px bg-[var(--cat-card-border)]"
            />
          )}
          <span
            className={`relative mt-1 size-[11px] shrink-0 rounded-full ${item.done ? 'bg-[#16a34a]' : 'border border-[var(--cat-control-border)] bg-[var(--cat-card)]'}`}
          />
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-[var(--cat-ink)]">{item.label}</p>
            <p
              className={`text-[12px] ${item.done ? 'text-[var(--cat-ink-2)]' : 'text-[var(--cat-ink-3)]'}`}
            >
              {item.when}
              {item.detail && ` · ${item.detail}`}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
