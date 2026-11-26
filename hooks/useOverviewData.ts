'use client'

import type { DomainAnalysisView } from '@/features/catalyst/components/overview/DomainAnalysisCard'
import { domainAnalysis } from '@/features/catalyst/domain-categories'
import { citationChanges } from '@/features/catalyst/overview-citation-changes'
import { demoDates, demoKpis, demoTrend } from '@/features/catalyst/overview-demo'
import {
  DEMO_CITATIONS,
  DEMO_DOMAINS,
  DEMO_PREVIOUS_CITATIONS,
  DEMO_PROMPTS,
  DEMO_SENTIMENT,
} from '@/features/catalyst/overview-demo-sections'
import { promptPerformance, type PromptPerformance } from '@/features/catalyst/overview-prompts'
import { sentimentBreakdown, type SentimentBreakdown } from '@/features/catalyst/overview-sentiment'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCitationChanges, type ChangesView } from '@/hooks/useCitationChanges'
import { useCompetitorTrend, type CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useCompletedRuns } from '@/hooks/useCompletedRuns'
import { useOverviewKpis, type Kpi } from '@/hooks/useOverviewKpis'
import { usePrompts } from '@/hooks/usePrompts'
import { env } from '@/lib/env'

export type { ChangesView } from '@/hooks/useCitationChanges'

/** Design previews only: the Overview shows labelled sample data instead of the brand's numbers. */
const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'
const NO_PROMPTS: PromptPerformance = { engines: [], prompts: [], named: 0 }

export interface PromptsView {
  data: PromptPerformance
  isLoading: boolean
  isError: boolean
}

export interface SentimentView {
  breakdown: SentimentBreakdown
  /** The 0-100 sentiment score (the Sentiment KPI); null when there is none. */
  score: number | null
  previous: number | null
  isLoading: boolean
  isError: boolean
}

interface OverviewData {
  kpis: Kpi[]
  trend: CompetitorTrend
  prompts: PromptsView
  changes: ChangesView
  sentiment: SentimentView
  domains: DomainAnalysisView
  /** ISO date of the latest analysis, if any. */
  lastAnalysed?: string
  /** True when the numbers are sample data. */
  isDemo: boolean
}

/** The sentiment card's data: the KPI's score (so both agree) with the tone of the answers. */
function sentimentView(
  kpis: Kpi[],
  breakdown: SentimentBreakdown,
  isLoading: boolean,
): SentimentView {
  const kpi = kpis.find(k => k.key === 'sentiment')
  return {
    breakdown,
    score: kpi?.value ?? null,
    previous: kpi?.previous ?? null,
    isLoading,
    isError: false,
  }
}

/** The labelled sample data shown on design previews. */
function demoData(range: number): OverviewData {
  const kpis = demoKpis()
  const ready = { isLoading: false, isError: false }
  return {
    kpis,
    trend: demoTrend(range),
    prompts: { data: DEMO_PROMPTS, ...ready },
    changes: {
      rows: citationChanges(DEMO_CITATIONS, DEMO_PREVIOUS_CITATIONS),
      hasPrevious: true,
      ...ready,
    },
    sentiment: sentimentView(kpis, DEMO_SENTIMENT, false),
    domains: { data: domainAnalysis(DEMO_DOMAINS), ...ready },
    lastAnalysed: demoDates().at(-1),
    isDemo: true,
  }
}

/** Everything the Overview shows: the brand's real numbers, or sample data in a design preview. */
export function useOverviewData(range: number): OverviewData {
  const { runs } = useCompletedRuns(2)
  const { kpis } = useOverviewKpis()
  const trend = useCompetitorTrend(range)
  // Same run slug as the Prompts page, so both share one cached query and agree.
  const { slug } = useActiveProject()
  const tracked = usePrompts(slug)
  const changes = useCitationChanges(slug, runs)
  if (DEMO) return demoData(range)
  const engineOrder = trend.engines.map(e => e.engine)
  return {
    kpis,
    trend,
    prompts: {
      data: tracked.data ? promptPerformance(tracked.data.prompts) : NO_PROMPTS,
      isLoading: tracked.isLoading,
      isError: tracked.isError,
    },
    changes,
    sentiment: sentimentView(
      kpis,
      sentimentBreakdown(tracked.data?.prompts ?? [], engineOrder),
      tracked.isLoading,
    ),
    // Real categories arrive with the backend endpoint; until then the card shows its empty state.
    domains: { data: domainAnalysis([]), isLoading: false, isError: false },
    lastAnalysed: runs[0]?.created_at,
    isDemo: false,
  }
}
