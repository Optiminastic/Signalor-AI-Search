'use client'

import { AddDeliverableDialog } from '@/features/catalyst/components/plan/AddDeliverableDialog'
import { DeliverableDrawer } from '@/features/catalyst/components/plan/DeliverableDrawer'
import { ImportResultBanner } from '@/features/catalyst/components/plan/ImportResultBanner'
import { LagSimulator } from '@/features/catalyst/components/plan/LagSimulator'
import { LagStrip } from '@/features/catalyst/components/plan/LagStrip'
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
        <span className="rounded-md bg-[var(--cat-hover)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--cat-ink-2)]">
          Sample data
        </span>
      </div>
      <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
        30-60-90 Day SEO, AEO & GEO Roadmap · Forecasted by client turnaround lag
      </p>
    </div>
  )
}

function Toolbar({ page }: { page: PlanPage }): JSX.Element {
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
    />
  )
}

/** The table card: the deliverables, or the SOW lines. */
function Content({ page }: { page: PlanPage }): JSX.Element {
  const { sow, share, verify } = usePlanStore()
  return (
    <section
      aria-label={page.view === 'forecast' ? 'Deliverables' : 'SOW & Governance'}
      className={PLAN_CARD}
    >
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
    <div className="-mx-3 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pb-6 [&>*]:shrink-0">
      <Title />
      <Toolbar page={page} />
      {page.importResult && (
        <ImportResultBanner result={page.importResult} onClose={page.clearImportResult} />
      )}
      {page.showStats && (
        <LagStrip
          summary={page.summary}
          awaiting={page.awaiting}
          onAwaitingClick={() => page.setFilter('awaiting_client')}
          simulating={page.simulated !== null}
        />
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
