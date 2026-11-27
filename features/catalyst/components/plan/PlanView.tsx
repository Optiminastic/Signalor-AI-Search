'use client'

import { AddDeliverableDialog } from '@/features/catalyst/components/plan/AddDeliverableDialog'
import { DeliverableDrawer } from '@/features/catalyst/components/plan/DeliverableDrawer'
import { ImportResultBanner } from '@/features/catalyst/components/plan/ImportResultBanner'
import { LagCards } from '@/features/catalyst/components/plan/LagCards'
import { LagSimulator } from '@/features/catalyst/components/plan/LagSimulator'
import { PlanHeader } from '@/features/catalyst/components/plan/PlanHeader'
import { PlanTabs } from '@/features/catalyst/components/plan/PlanTabs'
import { usePlanPage, type PlanPage } from '@/hooks/usePlanPage'
import { usePlanStore } from '@/stores/usePlanStore'

/** The lag cards, with the what-if simulator under them while it's open. */
function LagSection({ page }: { page: PlanPage }): JSX.Element {
  return (
    <>
      <LagCards
        summary={page.summary}
        awaiting={page.awaiting}
        onAwaitingClick={() => page.setFilter('awaiting_client')}
        simulating={page.simulated !== null}
        onToggleSimulator={page.toggleSimulator}
      />
      {page.simulated && (
        <LagSimulator
          lags={page.simulated}
          onChange={page.setSimulated}
          onReset={() => page.setSimulated(page.learned)}
        />
      )}
    </>
  )
}

/** The Plan tab: header, lag cards (and simulator), the two views, drawer and dialog. */
export function PlanView(): JSX.Element {
  const page = usePlanPage()
  const { sow, share, verify, add } = usePlanStore()
  return (
    <div className="-mx-3 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 pb-6 [&>*]:shrink-0">
      <PlanHeader
        onAdd={() => page.setAdding(true)}
        onExport={page.exportCsv}
        onImport={page.importFile}
      />
      {page.importResult && (
        <ImportResultBanner result={page.importResult} onClose={page.clearImportResult} />
      )}
      <LagSection page={page} />
      <PlanTabs
        deliverables={page.deliverables}
        sow={sow}
        summary={page.summary}
        filter={page.filter}
        onFilter={page.setFilter}
        actions={{ onShare: share, onVerify: verify, onDetails: page.setOpenId }}
      />
      {page.open && (
        <DeliverableDrawer
          deliverable={page.open}
          summary={page.summary}
          onClose={() => page.setOpenId(null)}
        />
      )}
      {page.adding && <AddDeliverableDialog onAdd={add} onClose={() => page.setAdding(false)} />}
    </div>
  )
}
