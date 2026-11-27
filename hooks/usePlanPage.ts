'use client'

import { useState } from 'react'

import { parseImport, planCsv, type ImportResult } from '@/features/catalyst/plan/plan-csv'
import { learnedLags, type LagSummary } from '@/features/catalyst/plan/plan-forecast'
import type { Deliverable, PillarLags } from '@/features/catalyst/plan/plan-types'
import type { PlanFilter } from '@/features/catalyst/plan/plan-view-model'
import { downloadCsv } from '@/lib/download-csv'
import { usePlanStore } from '@/stores/usePlanStore'

export interface PlanPage {
  deliverables: Deliverable[]
  /** Learned lags, or the simulated ones while the simulator is open. */
  summary: LagSummary
  learned: PillarLags
  simulated: PillarLags | null
  setSimulated: (lags: PillarLags | null) => void
  filter: PlanFilter
  setFilter: (filter: PlanFilter) => void
  openId: string | null
  /** The deliverable whose drawer is open. */
  open: Deliverable | undefined
  /** How many deliverables wait on the client. */
  awaiting: number
  /** Opens the simulator at the learned lags, or closes it. */
  toggleSimulator: () => void
  setOpenId: (id: string | null) => void
  adding: boolean
  setAdding: (adding: boolean) => void
  importResult: ImportResult | null
  clearImportResult: () => void
  exportCsv: () => void
  importFile: (file: File) => void
}

/** The Plan tab's page state: filters, drawer, dialog, lag simulator, import and export. */
export function usePlanPage(): PlanPage {
  const { deliverables, addMany } = usePlanStore()
  const [filter, setFilter] = useState<PlanFilter>('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [simulated, setSimulated] = useState<PillarLags | null>(null)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const learned = learnedLags(deliverables)
  const summary = simulated ? { ...learned, lags: simulated } : learned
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
  return {
    deliverables,
    summary,
    learned: learned.lags,
    simulated,
    setSimulated,
    filter,
    setFilter,
    openId,
    open: deliverables.find(d => d.id === openId),
    awaiting: deliverables.filter(d => d.status === 'awaiting_client').length,
    toggleSimulator: () => setSimulated(simulated ? null : learned.lags),
    setOpenId,
    adding,
    setAdding,
    importResult,
    clearImportResult: () => setImportResult(null),
    exportCsv: () => downloadCsv('plan.csv', planCsv(deliverables, summary.lags)),
    importFile,
  }
}
