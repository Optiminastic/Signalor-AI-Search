import { PLAN_OUTLINE_BUTTON, PLAN_TD } from '@/features/catalyst/components/plan/plan-styles'
import { StatusPill } from '@/features/catalyst/components/plan/StatusPill'
import { forecast, type PickupWindow } from '@/features/catalyst/plan/plan-forecast'
import {
  OWNER_LABEL,
  PILLAR_LABEL,
  type Deliverable,
  type PillarLags,
} from '@/features/catalyst/plan/plan-types'
import { timelineSteps, type TimelineStep } from '@/features/catalyst/plan/plan-view-model'
import type { SowLine } from '@/features/catalyst/plan/sow-line'
import { ArrowUpRight } from '@/lib/icons'

export interface RowActions {
  onShare: (id: string) => void
  onVerify: (id: string) => void
  onDetails: (id: string) => void
}

interface PlanRowProps {
  deliverable: Deliverable
  lags: PillarLags
  pickup: PickupWindow
  selected: boolean
  onSelect: (id: string) => void
  actions: RowActions
  /** The SOW activity behind this deliverable, when it is one. */
  sow: SowLine | null
}

/** One date column: facts in ink, estimates muted, a measured result green (or red). */
function DateCell({ step }: { step: TimelineStep }): JSX.Element {
  let tone = step.state === 'done' ? 'text-[var(--cat-ink)]' : 'text-[var(--cat-ink-3)]'
  if (step.emphasis === 'positive') tone = 'font-medium text-[#15803d] dark:text-[#4ade80]'
  if (step.emphasis === 'negative') tone = 'font-medium text-[#c13b2f] dark:text-[#f87171]'
  return <td className={`${PLAN_TD} tabular-nums ${tone}`}>{step.value}</td>
}

function Action({ d, actions }: { d: Deliverable; actions: RowActions }): JSX.Element {
  if (d.status === 'ready_to_share') {
    return (
      <button
        type="button"
        onClick={() => actions.onShare(d.id)}
        className="inline-flex h-7 items-center gap-1 rounded-md border border-[#e04a3d] px-2.5 text-[12.5px] font-medium text-[#c13b2f] hover:bg-[#fdecea] dark:text-[#ef6a5e] dark:hover:bg-[#2e1816]"
      >
        Share
        <ArrowUpRight size={13} strokeWidth={2.2} aria-hidden />
      </button>
    )
  }
  if (d.status === 'awaiting_client') {
    return (
      <button
        type="button"
        onClick={() => actions.onVerify(d.id)}
        className={`${PLAN_OUTLINE_BUTTON} h-7 px-2.5 text-[12.5px]`}
      >
        Verify
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={() => actions.onDetails(d.id)}
      className="h-7 rounded-md px-2.5 text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
    >
      Details
    </button>
  )
}

interface SelectCellProps {
  d: Deliverable
  selected: boolean
  onSelect: (id: string) => void
}

function SelectCell({ d, selected, onSelect }: SelectCellProps): JSX.Element {
  return (
    <td className={`${PLAN_TD} w-10`}>
      <input
        type="checkbox"
        checked={selected}
        onChange={() => onSelect(d.id)}
        aria-label={`Select ${d.title}`}
        className="size-4 accent-[#e04a3d]"
      />
    </td>
  )
}

function TitleCell({
  d,
  onDetails,
}: {
  d: Deliverable
  onDetails: (id: string) => void
}): JSX.Element {
  return (
    <td className={`${PLAN_TD} max-w-0`}>
      <button
        type="button"
        onClick={() => onDetails(d.id)}
        className="block w-full truncate text-left font-medium hover:underline"
        title={d.title}
      >
        {d.title}
      </button>
    </td>
  )
}

/** One of the SOW's editable cells; a dash for a deliverable that is not an SOW activity. */
function SowCell({ value }: { value: string | undefined }): JSX.Element {
  return (
    <td className={`${PLAN_TD} max-w-0 truncate text-[var(--cat-ink-2)]`} title={value}>
      {value ?? '-'}
    </td>
  )
}

/** A deliverable on one compact line; selected rows are tinted with a red edge. */
export function PlanRow({
  deliverable: d,
  lags,
  pickup,
  selected,
  onSelect,
  actions,
  sow,
}: PlanRowProps): JSX.Element {
  const [shared, live, impact] = timelineSteps(d, forecast(d, lags, pickup))
  return (
    <tr
      className={`border-t border-[var(--cat-card-border)] ${selected ? 'bg-[#fdf0ee] shadow-[inset_3px_0_0_#e04a3d] dark:bg-[#2a1715]' : 'hover:bg-[var(--cat-hover)]/40'}`}
    >
      <SelectCell d={d} selected={selected} onSelect={onSelect} />
      <TitleCell d={d} onDetails={actions.onDetails} />
      <td className={`${PLAN_TD} text-[var(--cat-ink-2)]`}>{PILLAR_LABEL[d.pillar]}</td>
      <td className={`${PLAN_TD} text-[var(--cat-ink-2)]`}>{OWNER_LABEL.agency[d.owner]}</td>
      <SowCell value={sow?.qty} />
      <SowCell value={sow?.sla} />
      <DateCell step={shared} />
      <DateCell step={live} />
      <DateCell step={impact} />
      <td className={PLAN_TD}>
        <StatusPill status={d.status} />
      </td>
      <td className={`${PLAN_TD} text-right`}>
        <Action d={d} actions={actions} />
      </td>
    </tr>
  )
}
