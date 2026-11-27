'use client'

import { useState } from 'react'

import { AddDeliverableDialog } from '@/features/catalyst/components/plan/AddDeliverableDialog'
import { DeliverableDrawer } from '@/features/catalyst/components/plan/DeliverableDrawer'
import { LagCards } from '@/features/catalyst/components/plan/LagCards'
import { PlanHeader } from '@/features/catalyst/components/plan/PlanHeader'
import { PlanTabs } from '@/features/catalyst/components/plan/PlanTabs'
import { learnedLags } from '@/features/catalyst/plan/plan-forecast'
import type { PlanFilter } from '@/features/catalyst/plan/plan-view-model'
import { usePlanStore } from '@/stores/usePlanStore'

/** The Plan tab: header, client turnaround lag, the two views, the drawer and the dialog. */
export function PlanView(): JSX.Element {
  const { deliverables, sow, share, verify, add } = usePlanStore()
  const [filter, setFilter] = useState<PlanFilter>('all')
  const [adding, setAdding] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const summary = learnedLags(deliverables)
  const open = deliverables.find(d => d.id === openId)
  const awaiting = deliverables.filter(d => d.status === 'awaiting_client').length
  return (
    <div className="-mx-3 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 pb-6 [&>*]:shrink-0">
      <PlanHeader onAdd={() => setAdding(true)} />
      <LagCards
        summary={summary}
        awaiting={awaiting}
        onAwaitingClick={() => setFilter('awaiting_client')}
      />
      <PlanTabs
        deliverables={deliverables}
        sow={sow}
        summary={summary}
        filter={filter}
        onFilter={setFilter}
        actions={{ onShare: share, onVerify: verify, onDetails: setOpenId }}
      />
      {open && (
        <DeliverableDrawer deliverable={open} summary={summary} onClose={() => setOpenId(null)} />
      )}
      {adding && <AddDeliverableDialog onAdd={add} onClose={() => setAdding(false)} />}
    </div>
  )
}
