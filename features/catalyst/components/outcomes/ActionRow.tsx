import { OutcomeChain } from '@/features/catalyst/components/outcomes/OutcomeChain'
import { ResultPill } from '@/features/catalyst/components/outcomes/ResultPill'
import { PLAN_TD } from '@/features/catalyst/components/plan/plan-styles'
import {
  ACTOR_LABEL,
  KIND_LABEL,
  type SignalAction,
} from '@/features/catalyst/signals/signals-types'
import { shortDay } from '@/features/catalyst/signals/signals-view-model'

interface ActionRowProps {
  action: SignalAction
  onOpen: (id: string) => void
}

/** The action's title (opens the drawer) with its type underneath. */
function TitleCell({ action, onOpen }: ActionRowProps): JSX.Element {
  return (
    <td className={`${PLAN_TD} max-w-0`}>
      <button
        type="button"
        onClick={() => onOpen(action.id)}
        className="block w-full truncate text-left font-medium hover:underline"
        title={action.title}
      >
        {action.title}
      </button>
      <span className="text-[11.5px] text-[var(--cat-ink-3)]">
        {KIND_LABEL[action.kind]}
        {action.placedOn && ` · on ${action.placedOn}`}
      </span>
    </td>
  )
}

/** One action on one row: when, what, where, who, what it caused, how sure. */
export function ActionRow({ action, onOpen }: ActionRowProps): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-card-border)] hover:bg-[var(--cat-hover)]/40">
      <td className={`${PLAN_TD} text-[var(--cat-ink-2)] tabular-nums`}>{shortDay(action.at)}</td>
      <TitleCell action={action} onOpen={onOpen} />
      <td
        className={`${PLAN_TD} max-w-0 truncate font-mono text-[12px] text-[var(--cat-ink-2)]`}
        title={action.targetUrl}
      >
        {action.targetUrl}
      </td>
      <td className={`${PLAN_TD} text-[var(--cat-ink-2)]`}>{ACTOR_LABEL[action.actor]}</td>
      <td className={PLAN_TD}>
        <OutcomeChain action={action} />
      </td>
      <td className={PLAN_TD}>
        <ResultPill result={action.result} />
      </td>
    </tr>
  )
}
