import { outcomeParts } from '@/features/catalyst/signals/action-outcome'
import { STAGE_LABEL, type SignalAction } from '@/features/catalyst/signals/signals-types'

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

function Parts({ action }: { action: SignalAction }): JSX.Element {
  const parts = outcomeParts(action)
  return (
    <span className="min-w-0 truncate">
      {parts.map((p, i) => (
        <span
          key={p.text}
          title={p.title}
          className={p.kind === 'result' ? 'text-[var(--cat-ink)]' : 'text-[var(--cat-ink-3)]'}
        >
          {i > 0 ? <span className="mx-1.5 text-[var(--cat-ink-3)]">·</span> : null}
          {p.text}
        </span>
      ))}
    </span>
  )
}

/** One line: stage dots, then what the action achieved (visitors, AI sites, another improvement) or where it stands. */
export function OutcomeChain({ action }: { action: SignalAction }): JSX.Element {
  return (
    <span className="flex items-center gap-3 text-[12.5px]">
      <StageDots action={action} />
      <Parts action={action} />
    </span>
  )
}
