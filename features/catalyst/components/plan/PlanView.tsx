'use client'

import { useState } from 'react'

import { ForecastTable } from '@/features/catalyst/components/plan/ForecastTable'
import { LagCards } from '@/features/catalyst/components/plan/LagCards'
import { PlanHeader } from '@/features/catalyst/components/plan/PlanHeader'
import { learnedLags } from '@/features/catalyst/plan/plan-forecast'
import type { PlanFilter } from '@/features/catalyst/plan/plan-view-model'
import { usePlanStore } from '@/stores/usePlanStore'

/** The Plan tab: header, client turnaround lag, and the Smart Forecast of deliverables. */
export function PlanView(): JSX.Element {
  const deliverables = usePlanStore(s => s.deliverables)
  const share = usePlanStore(s => s.share)
  const verify = usePlanStore(s => s.verify)
  const [filter, setFilter] = useState<PlanFilter>('all')
  const summary = learnedLags(deliverables)
  const awaiting = deliverables.filter(d => d.status === 'awaiting_client').length
  return (
    <div className="-mx-3 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 pb-6 [&>*]:shrink-0">
      <PlanHeader />
      <LagCards
        summary={summary}
        awaiting={awaiting}
        onAwaitingClick={() => setFilter('awaiting_client')}
      />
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
          onFilter={setFilter}
          actions={{ onShare: id => share(id), onVerify: id => verify(id) }}
        />
      </section>
    </div>
  )
}
