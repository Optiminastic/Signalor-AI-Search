'use client'

import { useRef } from 'react'

import { ClientEmailField } from '@/features/catalyst/components/plan/ClientEmailField'
import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import { PlanSwitch } from '@/features/catalyst/components/plan/PlanSwitch'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import { PLAN_FILTERS, type PlanFilter } from '@/features/catalyst/plan/plan-view-model'
import { ArrowUp, Download, Plus, SlidersHorizontal } from '@/lib/icons'

export type PlanViewMode = 'forecast' | 'sow' | 'master'

interface PlanToolbarProps {
  view: PlanViewMode
  onView: (view: PlanViewMode) => void
  filter: PlanFilter
  onFilter: (filter: PlanFilter) => void
  showStats: boolean
  onShowStats: (show: boolean) => void
  simulating: boolean
  onToggleSimulator: () => void
  onImport: (file: File) => void
  onExport: () => void
  onAdd: () => void
  clientEmail: string
  onClientEmail: (email: string) => void
}

function ImportButton({ onImport }: { onImport: (file: File) => void }): JSX.Element {
  const input = useRef<HTMLInputElement>(null)
  const pick = (file: File | undefined): void => {
    if (file) onImport(file)
  }
  return (
    <>
      <input
        ref={input}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={e => {
          pick(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <button
        type="button"
        className={PLAN_OUTLINE_BUTTON}
        onClick={() => input.current?.click()}
        title="CSV columns: title, pillar, owner, shared_at (optional)"
      >
        <ArrowUp size={14} strokeWidth={2} />
        Import
      </button>
    </>
  )
}

/** The View dropdown, in order. The Master SOW Sheet comes first and is the page's default. */
export const PLAN_VIEWS: { value: PlanViewMode; label: string }[] = [
  { value: 'master', label: 'Master SOW Sheet (30)' },
  { value: 'forecast', label: 'Smart Forecast' },
  { value: 'sow', label: 'SOW & Governance' },
]
export const DEFAULT_PLAN_VIEW: PlanViewMode = 'master'
const FILTER_OPTIONS = PLAN_FILTERS.map(f => ({
  value: f.value,
  label: f.value === 'all' ? 'All deliverables' : f.label,
}))

/** View, filter, simulator and statistics on the left; import, export and add on the right. */
export function PlanToolbar(p: PlanToolbarProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <ToolbarSelect label="View" value={p.view} options={PLAN_VIEWS} onChange={p.onView} />
        {p.view === 'forecast' && (
          <ToolbarSelect
            label="Filter"
            value={p.filter}
            options={FILTER_OPTIONS}
            onChange={p.onFilter}
          />
        )}
        <button
          type="button"
          onClick={p.onToggleSimulator}
          aria-pressed={p.simulating}
          className={`${PLAN_OUTLINE_BUTTON} ${p.simulating ? 'border-[#e04a3d] text-[#c13b2f] dark:text-[#ef6a5e]' : ''}`}
        >
          <SlidersHorizontal size={14} strokeWidth={2} />
          Simulate lag
        </button>
        <span className="mx-1 hidden h-5 w-px bg-[var(--cat-card-border)] sm:block" aria-hidden />
        <PlanSwitch label="Show statistics" on={p.showStats} onChange={p.onShowStats} />
      </div>
      <div className="flex items-center gap-2">
        <ClientEmailField value={p.clientEmail} onChange={p.onClientEmail} />
        <ImportButton onImport={p.onImport} />
        <button type="button" className={PLAN_OUTLINE_BUTTON} onClick={p.onExport}>
          <Download size={14} strokeWidth={2} />
          Export
        </button>
        <PrimaryButton icon={Plus} onClick={p.onAdd}>
          Add Deliverable
        </PrimaryButton>
      </div>
    </div>
  )
}
