'use client'

import { useState } from 'react'

import type { RowActions } from '@/features/catalyst/components/plan/DeliverableRow'
import { ForecastTable } from '@/features/catalyst/components/plan/ForecastTable'
import { SowTable } from '@/features/catalyst/components/plan/SowTable'
import type { LagSummary } from '@/features/catalyst/plan/plan-forecast'
import { sowProgress, type SowQuota } from '@/features/catalyst/plan/plan-sow'
import type { Deliverable } from '@/features/catalyst/plan/plan-types'
import type { PlanFilter } from '@/features/catalyst/plan/plan-view-model'

type PlanTab = 'forecast' | 'sow'

const TABS: { value: PlanTab; label: string }[] = [
  { value: 'forecast', label: 'Smart Forecast' },
  { value: 'sow', label: 'SOW & Governance' },
]

interface PlanTabsProps {
  deliverables: Deliverable[]
  sow: SowQuota[]
  summary: LagSummary
  filter: PlanFilter
  onFilter: (filter: PlanFilter) => void
  actions: RowActions
}

function TabBar({
  tab,
  onTab,
  count,
}: {
  tab: PlanTab
  onTab: (t: PlanTab) => void
  count: string
}): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--cat-card-border)] px-4">
      <div role="tablist" aria-label="Plan views" className="flex gap-6">
        {TABS.map(t => {
          const on = t.value === tab
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => onTab(t.value)}
              className={`-mb-px border-b-2 py-3 text-[13.5px] font-semibold transition-colors ${
                on
                  ? 'border-[#e04a3d] text-[var(--cat-ink)]'
                  : 'border-transparent text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'
              }`}
            >
              {t.label}
            </button>
          )
        })}
      </div>
      <span className="text-[12px] text-[var(--cat-ink-3)] tabular-nums">{count}</span>
    </div>
  )
}

/** The plan's two views in one card: the Smart Forecast table and SOW & Governance. */
export function PlanTabs({
  deliverables,
  sow,
  summary,
  filter,
  onFilter,
  actions,
}: PlanTabsProps): JSX.Element {
  const [tab, setTab] = useState<PlanTab>('forecast')
  const count = `${deliverables.length} ${deliverables.length === 1 ? 'deliverable' : 'deliverables'}`
  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <TabBar tab={tab} onTab={setTab} count={count} />
      {tab === 'forecast' ? (
        <ForecastTable
          deliverables={deliverables}
          lags={summary.lags}
          filter={filter}
          onFilter={onFilter}
          actions={actions}
        />
      ) : (
        <SowTable rows={sowProgress(sow, deliverables)} />
      )}
    </section>
  )
}
