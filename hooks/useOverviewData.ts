'use client'

import { demoDates, demoKpis, demoTrend } from '@/features/catalyst/overview-demo'
import { useCompetitorTrend, type CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useCompletedRuns } from '@/hooks/useCompletedRuns'
import { useOverviewKpis, type Kpi } from '@/hooks/useOverviewKpis'
import { env } from '@/lib/env'

/** Design previews only: the Overview shows labelled sample data instead of the brand's numbers. */
const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'

interface OverviewData {
  kpis: Kpi[]
  trend: CompetitorTrend
  /** ISO date of the latest analysis, if any. */
  lastAnalysed?: string
  /** True when the numbers are sample data. */
  isDemo: boolean
}

/** Everything the Overview shows: the brand's real numbers, or sample data in a design preview. */
export function useOverviewData(range: number): OverviewData {
  const { runs } = useCompletedRuns(1)
  const { kpis } = useOverviewKpis()
  const trend = useCompetitorTrend(range)
  if (DEMO) {
    return {
      kpis: demoKpis(),
      trend: demoTrend(range),
      lastAnalysed: demoDates().at(-1),
      isDemo: true,
    }
  }
  return { kpis, trend, lastAnalysed: runs[0]?.created_at, isDemo: false }
}
