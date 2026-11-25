import { CompetitorTrendCard } from '@/features/catalyst/components/overview/CompetitorTrendCard'
import { KpiStrip } from '@/features/catalyst/components/overview/KpiStrip'
import { OverviewHeader } from '@/features/catalyst/components/overview/OverviewHeader'

/**
 * The Overview, rebuilt minimal: five headline numbers and how the brand compares
 * with its competitors over time. More sections follow once they're agreed.
 */
export function DashboardContent(): JSX.Element {
  return (
    <div className="-mx-3 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pb-6">
      <OverviewHeader />
      <KpiStrip />
      <CompetitorTrendCard />
    </div>
  )
}
