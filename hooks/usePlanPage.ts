'use client'

import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import type { TableSelection } from '@/features/catalyst/components/plan/PlanTable'
import {
  DEFAULT_PLAN_VIEW,
  type PlanViewMode,
} from '@/features/catalyst/components/plan/PlanToolbar'
import { parseImport, planCsv, type ImportResult } from '@/features/catalyst/plan/plan-csv'
import { learnedLags, type LagSummary } from '@/features/catalyst/plan/plan-forecast'
import { toggleAll, toggleId } from '@/features/catalyst/plan/plan-table'
import type { Deliverable, PillarLags } from '@/features/catalyst/plan/plan-types'
import { filterDeliverables, type PlanFilter } from '@/features/catalyst/plan/plan-view-model'
import { useActiveProject } from '@/hooks/useActiveProject'
import { usePickupForecast } from '@/hooks/usePickupForecast'
import type { Pickup } from '@/lib/api/pickup'
import { getPlanData } from '@/lib/api/plan'
import { downloadCsv } from '@/lib/download-csv'
import { usePlanStore } from '@/stores/usePlanStore'

const PREPARING_POLL_MS = 10_000

export interface PlanPage {
  deliverables: Deliverable[]
  /** The rows the filter keeps. */
  rows: Deliverable[]
  summary: LagSummary
  learned: PillarLags
  /** The brand's measured AI pickup data (null while loading). */
  pickup: Pickup | null
  simulated: PillarLags | null
  setSimulated: (lags: PillarLags | null) => void
  toggleSimulator: () => void
  view: PlanViewMode
  setView: (view: PlanViewMode) => void
  showStats: boolean
  setShowStats: (show: boolean) => void
  filter: PlanFilter
  setFilter: (filter: PlanFilter) => void
  page: number
  setPage: (page: number) => void
  selection: TableSelection
  open: Deliverable | undefined
  setOpenId: (id: string | null) => void
  awaiting: number
  adding: boolean
  setAdding: (adding: boolean) => void
  importResult: ImportResult | null
  clearImportResult: () => void
  exportCsv: () => void
  importFile: (file: File) => void
}

/** Selection plus the bulk actions on it. */
function useSelection(): TableSelection {
  const { share, verify } = usePlanStore()
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const clear = (): void => setSelected(new Set())
  return {
    selected,
    onSelect: id => setSelected(s => toggleId(s, id)),
    onSelectAll: visible => setSelected(s => toggleAll(s, visible)),
    onClear: clear,
    onShareSelected: () => {
      selected.forEach(id => share(id))
      clear()
    },
    onVerifySelected: () => {
      selected.forEach(id => verify(id))
      clear()
    },
  }
}

/** Import a CSV into the plan and keep its result for the banner. */
function useImport(
  deliverables: Deliverable[],
): Pick<PlanPage, 'importResult' | 'clearImportResult' | 'importFile'> {
  const addMany = usePlanStore(s => s.addMany)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const importFile = (file: File): void => {
    void file.text().then(text => {
      const result = parseImport(
        text,
        deliverables.map(d => d.title),
      )
      addMany(result.rows)
      setImportResult(result)
    })
  }
  return { importResult, clearImportResult: () => setImportResult(null), importFile }
}

/** Load the brand's real deliverables (built from its Actions) into the plan store. */
function usePlanData(): void {
  const { slug } = useActiveProject()
  const load = usePlanStore(s => s.load)
  const query = useQuery({
    queryKey: ['catalyst', 'plan', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getPlanData(slug as string),
    // The plan follows the Actions, which follow the score: check again until ready.
    refetchInterval: q => (q.state.data && !q.state.data.actionsReady ? PREPARING_POLL_MS : false),
  })
  useEffect(() => {
    if (slug && query.data) load(slug, query.data.deliverables)
  }, [slug, query.data, load])
}

/** The Plan tab's page state: view, filter, paging, selection, drawer, dialog, simulator, CSV. */
export function usePlanPage(): PlanPage {
  usePlanData()
  const deliverables = usePlanStore(s => s.deliverables)
  const [view, setView] = useState<PlanViewMode>(DEFAULT_PLAN_VIEW)
  const [showStats, setShowStats] = useState(true)
  const [filter, setFilterState] = useState<PlanFilter>('all')
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [simulated, setSimulated] = useState<PillarLags | null>(null)
  const selection = useSelection()
  const csvImport = useImport(deliverables)
  const pickup = usePickupForecast()
  const learned = { ...learnedLags(deliverables), pickup: pickup.window }
  const summary = simulated ? { ...learned, lags: simulated } : learned
  const setFilter = (next: PlanFilter): void => {
    setFilterState(next)
    setPage(1)
  }
  return {
    deliverables,
    rows: filterDeliverables(deliverables, filter),
    summary,
    learned: learned.lags,
    pickup: pickup.data,
    simulated,
    setSimulated,
    toggleSimulator: () => setSimulated(simulated ? null : learned.lags),
    view,
    setView,
    showStats,
    setShowStats,
    filter,
    setFilter,
    page,
    setPage,
    selection,
    open: deliverables.find(d => d.id === openId),
    setOpenId,
    awaiting: deliverables.filter(d => d.status === 'awaiting_client').length,
    adding,
    setAdding,
    ...csvImport,
    exportCsv: () => downloadCsv('plan.csv', planCsv(deliverables, summary.lags, summary.pickup)),
  }
}
