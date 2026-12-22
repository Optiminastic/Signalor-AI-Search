import { STATUS_LABEL, type DeliverableStatus } from '@/features/catalyst/plan/plan-types'

/** Tinted pills with the status word (colour never carries meaning alone). */
const LOOK: Record<DeliverableStatus, string> = {
  ready_to_share: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]',
  awaiting_client: 'bg-[#fef3c7] text-[#92400e] dark:bg-[#2b2210] dark:text-[#fbbf24]',
  live_tracking: 'bg-[#e0ecff] text-[#1d4ed8] dark:bg-[#18233b] dark:text-[#93c5fd]',
  impact_verified: 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]',
}

/** A deliverable's status as a small tinted pill. */
export function StatusPill({ status }: { status: DeliverableStatus }): JSX.Element {
  return (
    <span
      className={`inline-flex rounded-md px-2 py-0.5 text-[11.5px] font-medium ${LOOK[status]}`}
    >
      {STATUS_LABEL[status]}
    </span>
  )
}
