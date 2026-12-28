'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { StepBars } from '@/features/catalyst/components/outcomes/StepBars'
import { TrackerSetupCard } from '@/features/catalyst/components/outcomes/TrackerSetupCard'
import { SalesSourcesTable } from '@/features/catalyst/components/shopping/insights/SalesSourcesTable'
import { SalesStrip } from '@/features/catalyst/components/shopping/insights/SalesStrip'
import { TopActionsCard } from '@/features/catalyst/components/shopping/insights/TopActionsCard'
import { ShoppingSkeleton } from '@/features/catalyst/components/skeletons/ShoppingSkeleton'
import { useShoppingInsights } from '@/hooks/useShoppingInsights'
import type { Sales } from '@/lib/api/signals'

function Body({ sales }: { sales: Sales }): JSX.Element {
  const steps = sales.funnel.map(s => ({
    label: s.step,
    value: s.visits,
    note: s.rate === null || s.rate === undefined ? undefined : `${s.rate}%`,
  }))
  return (
    <>
      <SalesStrip sales={sales} />
      <div className="grid gap-4 lg:grid-cols-2">
        <StepBars
          title="Visitor journey"
          subtitle="Visits, then how many added to cart, reached checkout and ordered"
          steps={steps}
        />
        <TopActionsCard sales={sales} />
      </div>
      <SalesSourcesTable sales={sales} />
    </>
  )
}

const NO_TRACKER = (
  <p className="text-[12.5px] text-[var(--cat-ink-3)]">
    Sales appear here once the tracker sends visits. Orders come from your store&apos;s existing GA4
    ecommerce events, or from <code className="font-mono">signalor.track()</code>.
  </p>
)

/** Shopping > Insights: what visits from AI answers and Signalor's backlinks turned into. */
export function ShoppingInsightsView(): JSX.Element {
  const { sales, isLoading, isError } = useShoppingInsights()
  return (
    <div className="flex flex-col gap-4 pb-6 [&>*]:shrink-0">
      <DataState
        isLoading={isLoading}
        skeleton={<ShoppingSkeleton />}
        isError={isError}
        isEmpty={false}
      >
        {sales ? (
          <Body sales={sales} />
        ) : (
          <>
            <TrackerSetupCard />
            {NO_TRACKER}
          </>
        )}
      </DataState>
    </div>
  )
}
