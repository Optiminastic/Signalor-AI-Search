'use client'

import { LagCards } from '@/features/catalyst/components/plan/LagCards'
import { PlanHeader } from '@/features/catalyst/components/plan/PlanHeader'
import { learnedLags } from '@/features/catalyst/plan/plan-forecast'
import { usePlanStore } from '@/stores/usePlanStore'

/** The Plan tab: the roadmap header and client turnaround lag (the table comes next). */
export function PlanView(): JSX.Element {
  const deliverables = usePlanStore(s => s.deliverables)
  const summary = learnedLags(deliverables)
  const awaiting = deliverables.filter(d => d.status === 'awaiting_client').length
  return (
    <div className="-mx-3 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 pb-6 [&>*]:shrink-0">
      <PlanHeader />
      <LagCards summary={summary} awaiting={awaiting} />
    </div>
  )
}
