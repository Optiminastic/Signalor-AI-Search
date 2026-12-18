'use client'

import { AddDeliverableDialog } from '@/features/catalyst/components/plan/AddDeliverableDialog'
import { DeliverableDrawer } from '@/features/catalyst/components/plan/DeliverableDrawer'
import { ImportResultBanner } from '@/features/catalyst/components/plan/ImportResultBanner'
import { LagCards } from '@/features/catalyst/components/plan/LagCards'
import { LagSimulator } from '@/features/catalyst/components/plan/LagSimulator'
import { MasterSowSheet } from '@/features/catalyst/components/plan/MasterSowSheet'
import { PickupCard } from '@/features/catalyst/components/plan/PickupCard'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { PlanTable } from '@/features/catalyst/components/plan/PlanTable'
import { PlanToolbar } from '@/features/catalyst/components/plan/PlanToolbar'
import { SowTable } from '@/features/catalyst/components/plan/SowTable'
import { sowProgress } from '@/features/catalyst/plan/plan-sow'
import { usePlanPage, type PlanPage } from '@/hooks/usePlanPage'
import { usePlanStore } from '@/stores/usePlanStore'

function Title(): JSX.Element {
  return (
    <div>
      <div className="flex items-center gap-2.5">
        <h1 className="text-[20px] font-semibold tracking-tight text-[var(--cat-ink)]">Plan</h1>
      </div>
      <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
        30-60-90 Day SEO, AEO & GEO Roadmap · Forecasted by client turnaround lag
      </p>
    </div>
  )
}

function Toolbar({ page }: { page: PlanPage }): JSX.Element {
  const clientEmail = usePlanStore(s => s.clientEmail)
  const setClientEmail = usePlanStore(s => s.setClientEmail)
  return (
    <PlanToolbar
      view={page.view}
      onView={page.setView}
      filter={page.filter}
      onFilter={page.setFilter}
      showStats={page.showStats}
      onShowStats={page.setShowStats}
      simulating={page.simulated !== null}
      onToggleSimulator={page.toggleSimulator}
      onImport={page.importFile}
      onExport={page.exportCsv}
      onAdd={() => page.setAdding(true)}
      clientEmail={clientEmail}
      onClientEmail={setClientEmail}
    />
  )
}

/** The lag cards; "Awaiting Client" opens the forecast filtered to pending items. */
function PlanLagCards({ page }: { page: PlanPage }): JSX.Element {
  return (
    <LagCards
      summary={page.summary}
      simulated={page.simulated !== null}
      awaiting={page.awaiting}
      onShowAwaiting={() => {
        page.setView('forecast')
        page.setFilter('awaiting_client')
      }}
    />
  )
}

const VIEW_LABEL: Record<PlanPage['view'], string> = {
  forecast: 'Deliverables',
  sow: 'SOW & Governance',
  master: 'Master SOW Sheet',
}

/** The table card: the deliverables, the SOW lines, or the Master SOW template. */
function Content({ page }: { page: PlanPage }): JSX.Element {
  const { sow, share, verify } = usePlanStore()
  if (page.view === 'master') {
    return (
      <section aria-label={VIEW_LABEL.master} className={PLAN_CARD}>
        <MasterSowSheet />
      </section>
    )
  }
  return (
    <section aria-label={VIEW_LABEL[page.view]} className={PLAN_CARD}>
      {page.view === 'forecast' ? (
        <PlanTable
          rows={page.rows}
          lags={page.summary.lags}
          pickup={page.summary.pickup}
          page={page.page}
          onPage={page.setPage}
          selection={page.selection}
          actions={{ onShare: share, onVerify: verify, onDetails: page.setOpenId }}
        />
      ) : (
        <SowTable rows={sowProgress(sow, page.deliverables)} />
      )}
    </section>
  )
}

/** The Plan tab: a clean table view with a toolbar, optional statistics and the lag simulator. */
export function PlanView(): JSX.Element {
  const page = usePlanPage()
  const add = usePlanStore(s => s.add)
  return (
    <div className="flex flex-col gap-4 pb-6">
      <Title />
      <PlanLagCards page={page} />
      <Toolbar page={page} />
      {page.importResult && (
        <ImportResultBanner result={page.importResult} onClose={page.clearImportResult} />
      )}
      {page.showStats && page.view === 'forecast' && (
        <PickupCard window={page.summary.pickup} data={page.pickup} />
      )}
      {page.simulated && (
        <LagSimulator
          lags={page.simulated}
          onChange={page.setSimulated}
          onReset={() => page.setSimulated(page.learned)}
        />
      )}
      <Content page={page} />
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
