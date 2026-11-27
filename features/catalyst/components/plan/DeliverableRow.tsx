import { ForecastTimeline } from '@/features/catalyst/components/plan/ForecastTimeline'
import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/PlanHeader'
import { forecast } from '@/features/catalyst/plan/plan-forecast'
import {
  OWNER_LABEL,
  PILLAR_LABEL,
  STATUS_LABEL,
  type Deliverable,
  type DeliverableStatus,
  type PillarLags,
} from '@/features/catalyst/plan/plan-types'
import { timelineSteps } from '@/features/catalyst/plan/plan-view-model'
import { ArrowUpRight } from '@/lib/icons'

/** Each status: a dot and its word (never colour alone). */
const STATUS_TONE: Record<DeliverableStatus, { dot: string; text: string }> = {
  ready_to_share: { dot: 'var(--cat-ink-3)', text: 'text-[var(--cat-ink-2)]' },
  awaiting_client: { dot: '#f59e0b', text: 'text-[#b45309] dark:text-[#fbbf24]' },
  live_tracking: { dot: '#2563eb', text: 'text-[#1d4ed8] dark:text-[#93c5fd]' },
  impact_verified: { dot: '#16a34a', text: 'text-[#15803d] dark:text-[#4ade80]' },
}
const TAG =
  'rounded border border-[var(--cat-card-border)] bg-[var(--cat-hover)] px-1.5 py-px text-[11px] text-[var(--cat-ink-2)]'

export interface RowActions {
  onShare: (id: string) => void
  onVerify: (id: string) => void
  /** Opens the details drawer; the button stays disabled until it's wired. */
  onDetails?: (id: string) => void
}

interface DeliverableRowProps {
  deliverable: Deliverable
  lags: PillarLags
  actions: RowActions
}

/** Hands a ready deliverable to the client (brand-red outline, the row's one accent). */
function ShareButton({ onShare }: { onShare: () => void }): JSX.Element {
  return (
    <button
      type="button"
      onClick={onShare}
      className="inline-flex h-[30px] items-center gap-1 rounded-lg border border-[#e04a3d] bg-[var(--cat-card)] px-3 text-[13px] font-medium whitespace-nowrap text-[#c13b2f] transition-colors hover:bg-[#fdecea] dark:text-[#ef6a5e] dark:hover:bg-[#2e1816]"
    >
      Share
      <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden />
    </button>
  )
}

function RowAction({
  deliverable: d,
  actions,
}: {
  deliverable: Deliverable
  actions: RowActions
}): JSX.Element {
  if (d.status === 'ready_to_share') return <ShareButton onShare={() => actions.onShare(d.id)} />
  if (d.status === 'awaiting_client') {
    return (
      <button
        type="button"
        onClick={() => actions.onVerify(d.id)}
        className={`${PLAN_OUTLINE_BUTTON} h-[30px]`}
      >
        Verify
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={() => actions.onDetails?.(d.id)}
      disabled={!actions.onDetails}
      title={actions.onDetails ? undefined : 'Details arrive in the next step of the Plan build'}
      className="h-[30px] rounded-lg px-2.5 text-[13px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] disabled:cursor-not-allowed disabled:opacity-50"
    >
      Details
    </button>
  )
}

/** One deliverable: title and tags, its three-date forecast, status, and the next action. */
export function DeliverableRow({
  deliverable: d,
  lags,
  actions,
}: DeliverableRowProps): JSX.Element {
  const tone = STATUS_TONE[d.status]
  return (
    <tr className="border-t border-[var(--cat-card-border)] align-middle">
      <td className="px-4 py-3.5">
        <p className="text-[13.5px] font-medium text-[var(--cat-ink)]">{d.title}</p>
        <p className="mt-1.5 flex flex-wrap gap-1.5">
          <span className={TAG}>{PILLAR_LABEL[d.pillar]}</span>
          <span className={TAG}>{OWNER_LABEL.agency[d.owner]}</span>
        </p>
      </td>
      <td className="px-4 py-3.5">
        <ForecastTimeline steps={timelineSteps(d, forecast(d, lags))} />
      </td>
      <td className="px-4 py-3.5">
        <span className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium ${tone.text}`}>
          <span aria-hidden className="size-1.5 rounded-full" style={{ background: tone.dot }} />
          {STATUS_LABEL[d.status]}
        </span>
      </td>
      <td className="px-4 py-3.5 text-right">
        <RowAction deliverable={d} actions={actions} />
      </td>
    </tr>
  )
}
