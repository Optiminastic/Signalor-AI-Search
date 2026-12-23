'use client'

import { readinessKpi, withReadiness } from '@/features/catalyst/ai-readiness'
import type { DomainAnalysisView } from '@/features/catalyst/components/overview/DomainAnalysisCard'
import { domainAnalysis } from '@/features/catalyst/domain-categories'
import {
  citationChanges,
  domainTypes,
  withTypes,
} from '@/features/catalyst/overview-citation-changes'
import { demoDates, demoKpis, demoTrend } from '@/features/catalyst/overview-demo'
import {
  DEMO_CITATIONS,
  DEMO_DOMAINS,
  DEMO_PREVIOUS_CITATIONS,
  DEMO_PROMPTS,
  DEMO_SENTIMENT,
} from '@/features/catalyst/overview-demo-sections'
import { engineBreakdownFromAnswers, type EngineEntry } from '@/features/catalyst/overview-engines'
import { analysisLabels } from '@/features/catalyst/overview-metrics'
import { promptPerformance, type PromptPerformance } from '@/features/catalyst/overview-prompts'
import { sentimentBreakdown, type SentimentBreakdown } from '@/features/catalyst/overview-sentiment'
import {
  siteAuditChanges,
  siteAuditEngines,
  siteAuditKpis,
  siteAuditPillars,
  siteAuditLeaders,
  livePromptsFirst,
  siteAuditPrompts,
  siteAuditSeries,
  siteAuditYMax,
  type PillarScore,
} from '@/features/catalyst/overview-site-audit'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCitationChanges, type ChangesView } from '@/hooks/useCitationChanges'
import { useCompetitorTrend, type CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useCompletedRuns } from '@/hooks/useCompletedRuns'
import { useDomainAnalysis } from '@/hooks/useDomainAnalysis'
import { useDomainTypes } from '@/hooks/useDomainTypes'
import { useOverviewKpis, type Kpi } from '@/hooks/useOverviewKpis'
import { usePrompts } from '@/hooks/usePrompts'
import { useSiteAudit } from '@/hooks/useSiteAudit'
import { useSiteAuditGeo } from '@/hooks/useSiteAuditGeo'
import { useSiteAuditHistory, type SiteAuditPoint } from '@/hooks/useSiteAuditHistory'
import type { VisibilityLeader } from '@/lib/api/kpis'
import type { SiteAuditOverview } from '@/lib/api/siteAudit'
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
  /** The GEO pillars, 0-100 each, from the Site Audit; empty for other runs. */
  pillars: PillarScore[]
  /** ISO date of the latest analysis, if any. */
  lastAnalysed?: string
  /** True when the numbers are sample data. */
  isDemo: boolean
  /**
   * False while the Site Audit (and its history) still loads: the chart row's layout
   * depends on it, so the page waits instead of drawing one layout and swapping.
   */
  layoutReady: boolean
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
      rows: withTypes(
        citationChanges(DEMO_CITATIONS, DEMO_PREVIOUS_CITATIONS),
        domainTypes(DEMO_DOMAINS),
      ),
      hasPrevious: true,
      ...ready,
    },
    sentiment: sentimentView(kpis, DEMO_SENTIMENT, false),
    domains: { data: domainAnalysis(DEMO_DOMAINS), ...ready },
    pillars: [],
    lastAnalysed: demoDates().at(-1),
    isDemo: true,
    layoutReady: true,
  }
}

interface SiteAuditSources {
  ov: SiteAuditOverview
  history: SiteAuditPoint[]
  /** The live leaderboard: the same prompt answers as the KPI tiles. */
  leaderboard: VisibilityLeader[]
}

/**
 * Citation changes: the analysis-to-analysis comparison of the live prompt answers. The
 * Site Audit's own comparison stands in only when there is no earlier analysis and it
 * really matched an earlier audit of this brand; otherwise every source would read
 * "Not cited before" once it loaded.
 */
export function pickChanges(live: ChangesView, ov: SiteAuditOverview): ChangesView {
  if (live.hasPrevious || live.isLoading) return live
  const audit = siteAuditChanges(ov)
  const matched = audit.hasPrevious && audit.rows.some(r => r.change !== null)
  return matched ? { ...audit, isLoading: false, isError: false } : live
}

/** Engines from the answers Prompt performance shows; the snapshot's while there are none. */
function enginesFor(answers: PromptPerformance, snapshot: EngineEntry[]): EngineEntry[] {
  if (answers.engines.length === 0) return snapshot
  return engineBreakdownFromAnswers(answers, snapshot)
}

/**
 * The Site Audit's numbers under the same cards (runs made by the Site Audit engine).
 * Visibility and the leaderboard come from the live prompt answers when there are any,
 * so every card shows one number.
 */
function siteAuditData(
  base: OverviewData,
  { ov, history, leaderboard }: SiteAuditSources,
): OverviewData {
  const ready = { isLoading: false, isError: false }
  // One bar per Site Audit analysis; the latest alone while the history loads.
  const points = history.length > 0 ? history : [{ date: base.lastAnalysed ?? '', overview: ov }]
  const series = siteAuditSeries(points)
  const kpis = siteAuditKpis(base.kpis, ov)
  const visibility = kpis.find(k => k.key === 'visibility')
  const prompts = livePromptsFirst(base.prompts, siteAuditPrompts(ov))
  return {
    ...base,
    kpis,
    trend: {
      series,
      labels: analysisLabels(points.map(p => p.date).filter(Boolean)),
      yMax: siteAuditYMax(series),
      leaders: siteAuditLeaders(ov, series, leaderboard),
      engines: enginesFor(prompts.data, siteAuditEngines(ov)),
      analyses: points.length,
      totalAnalyses: points.length,
      ...ready,
    },
    prompts,
    pillars: siteAuditPillars(ov),
    changes: pickChanges(base.changes, ov),
  }
}

/** Everything the Overview shows: the brand's real numbers, or sample data in a design preview. */
export function useOverviewData(range: number): OverviewData {
  const { runs } = useCompletedRuns(2)
  const { runs: chartRuns } = useCompletedRuns()
  const { kpis, leaderboard } = useOverviewKpis(range)
  const trend = useCompetitorTrend(range)
  // Same run slug as the Prompts page, so both share one cached query and agree.
  const { slug } = useActiveProject()
  const tracked = usePrompts(slug)
  const changes = useCitationChanges(slug, runs)
  const domains = useDomainAnalysis(slug)
  const types = useDomainTypes(slug)
  const siteAudit = useSiteAudit(slug)
  const geo = useSiteAuditGeo(slug)
  const history = useSiteAuditHistory(DEMO ? [] : chartRuns)
  if (DEMO) return demoData(range)
  const base = trackedData({
    kpis: withReadiness(kpis, readinessKpi(geo.data, geo.isLoading)),
    trend,
    tracked,
    changes,
    domains,
    lastAnalysed: runs[0]?.created_at,
  })
  const layoutReady = !siteAudit.isLoading && !(siteAudit.overview && history.isLoading)
  const data = siteAudit.overview
    ? siteAuditData(base, { ov: siteAudit.overview, history: history.points, leaderboard })
    : base
  const rows = withTypes(data.changes.rows, types)
  return { ...data, changes: { ...data.changes, rows }, layoutReady }
}

interface TrackedSources {
  kpis: Kpi[]
  trend: CompetitorTrend
  tracked: ReturnType<typeof usePrompts>
  changes: ChangesView
  domains: DomainAnalysisView
  lastAnalysed?: string
}

/** The Overview from daily prompt tracking (runs made by the legacy pipeline). */
function trackedData({
  kpis,
  trend,
  tracked,
  changes,
  domains,
  lastAnalysed,
}: TrackedSources): OverviewData {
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
    domains,
    pillars: [],
    lastAnalysed,
    isDemo: false,
    layoutReady: true,
  }
}
