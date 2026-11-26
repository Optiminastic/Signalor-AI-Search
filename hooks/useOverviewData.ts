'use client'

import { demoDates, demoKpis, demoTrend } from '@/features/catalyst/overview-demo'
import { DEMO_CITATIONS, DEMO_PROMPTS } from '@/features/catalyst/overview-demo-sections'
import { promptPerformance, type PromptPerformance } from '@/features/catalyst/overview-prompts'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCitations, type CitationStats } from '@/hooks/useCitations'
import { useCompetitorTrend, type CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useCompletedRuns } from '@/hooks/useCompletedRuns'
import { useOverviewKpis, type Kpi } from '@/hooks/useOverviewKpis'
import { usePrompts } from '@/hooks/usePrompts'
import { env } from '@/lib/env'

/** Design previews only: the Overview shows labelled sample data instead of the brand's numbers. */
const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'
const NO_PROMPTS: PromptPerformance = { engines: [], prompts: [], named: 0 }

export interface PromptsView {
  data: PromptPerformance
  isLoading: boolean
  isError: boolean
}

export interface CitationsView {
  data: CitationStats | undefined
  isLoading: boolean
  isError: boolean
}

interface OverviewData {
  kpis: Kpi[]
  trend: CompetitorTrend
  prompts: PromptsView
  citations: CitationsView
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
  const latest = runs[0]
  // Same run slug as the Prompts page, so both share one cached query and agree.
  const { slug } = useActiveProject()
  const tracked = usePrompts(slug)
  const citations = useCitations(slug)
  if (DEMO) {
    return {
      kpis: demoKpis(),
      trend: demoTrend(range),
      prompts: { data: DEMO_PROMPTS, isLoading: false, isError: false },
      citations: { data: DEMO_CITATIONS, isLoading: false, isError: false },
      lastAnalysed: demoDates().at(-1),
      isDemo: true,
    }
  }
  const prompts = {
    data: tracked.data ? promptPerformance(tracked.data.prompts) : NO_PROMPTS,
    isLoading: tracked.isLoading,
    isError: tracked.isError,
  }
  return { kpis, trend, prompts, citations, lastAnalysed: latest?.created_at, isDemo: false }
}
