'use client'

import { useState } from 'react'

import { AddDeliverableDialog } from '@/features/catalyst/components/plan/AddDeliverableDialog'
import { DeliverableDrawer } from '@/features/catalyst/components/plan/DeliverableDrawer'
import type { RowActions } from '@/features/catalyst/components/plan/DeliverableRow'
import { ForecastTable } from '@/features/catalyst/components/plan/ForecastTable'
import { LagCards } from '@/features/catalyst/components/plan/LagCards'
import { PlanHeader } from '@/features/catalyst/components/plan/PlanHeader'
import { learnedLags, type LagSummary } from '@/features/catalyst/plan/plan-forecast'
import type { Deliverable } from '@/features/catalyst/plan/plan-types'
import type { PlanFilter } from '@/features/catalyst/plan/plan-view-model'
import { usePlanStore } from '@/stores/usePlanStore'

interface ForecastCardProps {
  deliverables: Deliverable[]
  summary: LagSummary
  filter: PlanFilter
  onFilter: (filter: PlanFilter) => void
  actions: RowActions
}

/** The card holding the Smart Forecast tab and its table. */
function ForecastCard({
  deliverables,
  summary,
  filter,
  onFilter,
  actions,
}: ForecastCardProps): JSX.Element {
  return (
    <section
      aria-labelledby="plan-forecast-heading"
      className="overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]"
    >
      <div className="flex items-center gap-6 border-b border-[var(--cat-card-border)] px-4">
        <h2
          id="plan-forecast-heading"
          className="-mb-px border-b-2 border-[#e04a3d] py-3 text-[13.5px] font-semibold text-[var(--cat-ink)]"
        >
          Smart Forecast
        </h2>
      </div>
      <ForecastTable
        deliverables={deliverables}
        lags={summary.lags}
        filter={filter}
        onFilter={onFilter}
        actions={actions}
      />
    </section>
  )
}

/** The Plan tab: header, client turnaround lag, the Smart Forecast, its drawer and dialog. */
export function PlanView(): JSX.Element {
  const { deliverables, share, verify, add } = usePlanStore()
  const [filter, setFilter] = useState<PlanFilter>('all')
  const [adding, setAdding] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const summary = learnedLags(deliverables)
  const open = deliverables.find(d => d.id === openId)
  const awaiting = deliverables.filter(d => d.status === 'awaiting_client').length
  const actions = { onShare: share, onVerify: verify, onDetails: setOpenId }
  return (
    <div className="-mx-3 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 pb-6 [&>*]:shrink-0">
      <PlanHeader onAdd={() => setAdding(true)} />
      <LagCards
        summary={summary}
        awaiting={awaiting}
        onAwaitingClick={() => setFilter('awaiting_client')}
      />
      <ForecastCard
        deliverables={deliverables}
        summary={summary}
        filter={filter}
        onFilter={setFilter}
        actions={actions}
      />
      {open && (
        <DeliverableDrawer deliverable={open} summary={summary} onClose={() => setOpenId(null)} />
      )}
      {adding && <AddDeliverableDialog onAdd={add} onClose={() => setAdding(false)} />}
    </div>
  )
}
