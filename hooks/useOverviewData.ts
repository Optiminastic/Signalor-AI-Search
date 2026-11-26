'use client'

import { citationChanges, type ChangeRow } from '@/features/catalyst/overview-citation-changes'
import { demoDates, demoKpis, demoTrend } from '@/features/catalyst/overview-demo'
import {
  DEMO_CITATIONS,
  DEMO_PREVIOUS_CITATIONS,
  DEMO_PROMPTS,
} from '@/features/catalyst/overview-demo-sections'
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

export interface ChangesView {
  rows: ChangeRow[]
  /** False when there is no earlier analysis to compare with. */
  hasPrevious: boolean
  isLoading: boolean
  isError: boolean
}

interface OverviewData {
  kpis: Kpi[]
  trend: CompetitorTrend
  prompts: PromptsView
  citations: CitationsView
  changes: ChangesView
  /** ISO date of the latest analysis, if any. */
  lastAnalysed?: string
  /** True when the numbers are sample data. */
  isDemo: boolean
}

/** Everything the Overview shows: the brand's real numbers, or sample data in a design preview. */
export function useOverviewData(range: number): OverviewData {
  const { runs } = useCompletedRuns(2)
  const { kpis } = useOverviewKpis()
  const trend = useCompetitorTrend(range)
  const latest = runs[0]
  // Same run slug as the Prompts page, so both share one cached query and agree.
  const { slug } = useActiveProject()
  const tracked = usePrompts(slug)
  const citations = useCitations(slug)
  // The analysis before the one shown: the second completed run when the shown one is the
  // latest completed, else (the shown one is still running) the latest completed.
  const previousSlug = runs[0]?.slug === slug ? runs[1]?.slug : runs[0]?.slug
  const previousCitations = useCitations(previousSlug)
  if (DEMO) {
    return {
      kpis: demoKpis(),
      trend: demoTrend(range),
      prompts: { data: DEMO_PROMPTS, isLoading: false, isError: false },
      citations: { data: DEMO_CITATIONS, isLoading: false, isError: false },
      changes: {
        rows: citationChanges(DEMO_CITATIONS, DEMO_PREVIOUS_CITATIONS),
        hasPrevious: true,
        isLoading: false,
        isError: false,
      },
      lastAnalysed: demoDates().at(-1),
      isDemo: true,
    }
  }
  const prompts = {
    data: tracked.data ? promptPerformance(tracked.data.prompts) : NO_PROMPTS,
    isLoading: tracked.isLoading,
    isError: tracked.isError,
  }
  const changes = {
    rows: citations.data ? citationChanges(citations.data, previousCitations.data) : [],
    hasPrevious: Boolean(previousCitations.data),
    isLoading: citations.isLoading || (Boolean(previousSlug) && previousCitations.isLoading),
    isError: citations.isError,
  }
  return {
    kpis,
    trend,
    prompts,
    citations,
    changes,
    lastAnalysed: latest?.created_at,
    isDemo: false,
  }
}
