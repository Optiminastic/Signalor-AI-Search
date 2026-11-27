'use client'

import { useRef } from 'react'

import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { PLAN_FILTERS, type PlanFilter } from '@/features/catalyst/plan/plan-view-model'
import { ArrowUp, ChevronDown, Download, Plus, SlidersHorizontal } from '@/lib/icons'

export type PlanViewMode = 'forecast' | 'sow'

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
}

interface SelectProps<T extends string> {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

/** A native select dressed as the toolbar's outline control, with a chevron. */
function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: SelectProps<T>): JSX.Element {
  return (
    <span className="relative inline-flex">
      <select
        aria-label={label}
        value={value}
        onChange={e => onChange(e.target.value as T)}
        className={`${PLAN_OUTLINE_BUTTON} cursor-pointer appearance-none pr-8`}
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        strokeWidth={2}
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--cat-ink-3)]"
      />
    </span>
  )
}

/** The "Show statistics" switch. */
function StatsSwitch({
  on,
  onChange,
}: {
  on: boolean
  onChange: (on: boolean) => void
}): JSX.Element {
  return (
    <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--cat-ink)]">
      Show statistics
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Show statistics"
        onClick={() => onChange(!on)}
        className={`relative h-5 w-9 rounded-full transition-colors ${on ? 'bg-[#e04a3d]' : 'bg-[var(--cat-control-border)]'}`}
      >
        <span
          className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${on ? 'left-[18px]' : 'left-0.5'}`}
        />
      </button>
    </span>
  )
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

const VIEWS: { value: PlanViewMode; label: string }[] = [
  { value: 'forecast', label: 'Smart Forecast' },
  { value: 'sow', label: 'SOW & Governance' },
]
const FILTER_OPTIONS = PLAN_FILTERS.map(f => ({
  value: f.value,
  label: f.value === 'all' ? 'All deliverables' : f.label,
}))

/** View, filter, simulator and statistics on the left; import, export and add on the right. */
export function PlanToolbar(p: PlanToolbarProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Select label="View" value={p.view} options={VIEWS} onChange={p.onView} />
        {p.view === 'forecast' && (
          <Select label="Filter" value={p.filter} options={FILTER_OPTIONS} onChange={p.onFilter} />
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
        <StatsSwitch on={p.showStats} onChange={p.onShowStats} />
      </div>
      <div className="flex items-center gap-2">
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
