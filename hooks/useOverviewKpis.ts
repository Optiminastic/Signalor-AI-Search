'use client'

import { useQueries } from '@tanstack/react-query'

import { overviewColor } from '@/features/catalyst/constants'
import {
  aiSessions,
  brandSentiment,
  brandVisibility,
  shareOfVoice,
} from '@/features/catalyst/overview-metrics'
import { useCitations } from '@/hooks/useCitations'
import { useCompletedRuns } from '@/hooks/useCompletedRuns'
import { useGaData } from '@/hooks/useGaData'
import { useRunMatrices } from '@/hooks/useRunMatrices'
import { getRankings } from '@/lib/api/analyzer'
import { queryKeys } from '@/lib/query-keys'

/** ready: show the value · loading · empty: no data yet · connect: needs Google Analytics. */
export type KpiState = 'ready' | 'loading' | 'empty' | 'connect'

export interface Kpi {
  key: 'visibility' | 'sov' | 'citations' | 'sentiment' | 'traffic'
  label: string
  /** What the number means (the info tooltip). */
  help: string
  /** Accent bar colour. */
  color: string
  value: number | null
  /** The same number last time; null hides both changes. */
  previous: number | null
  /** '%' for rates, '' for counts (visits) and 0-100 scores. */
  unit: '%' | ''
  /** How the absolute change reads: "3.2 pts" or "120 visits". */
  changeUnit: 'pts' | 'visits'
  /** What "last time" means for this number. */
  comparedWith: string
  state: KpiState
}

export type KpiData = Pick<Kpi, 'value' | 'previous' | 'state'>

const VS_ANALYSIS = 'vs last analysis'

function data(value: number | null, previous: number | null, loading: boolean): KpiData {
  if (loading) return { value: null, previous: null, state: 'loading' }
  return {
    value,
    previous: value === null ? null : previous,
    state: value === null ? 'empty' : 'ready',
  }
}

function useMatrixKpis(slugs: string[]): [KpiData, KpiData] {
  const { matrices, isLoading } = useRunMatrices(slugs)
  const [now, before] = matrices
  return [
    data(brandVisibility(now), brandVisibility(before), isLoading),
    data(shareOfVoice(now), shareOfVoice(before), isLoading),
  ]
}

function useCitationKpi(current?: string, previous?: string): KpiData {
  const now = useCitations(current)
  const before = useCitations(previous)
  const value = now.data && now.data.total > 0 ? now.data.brandPct : null
  const prior = before.data && before.data.total > 0 ? before.data.brandPct : null
  return data(value, prior, now.isLoading)
}

function useSentimentKpi(slugs: string[]): KpiData {
  const results = useQueries({
    queries: slugs.map(slug => ({
      queryKey: queryKeys.catalyst.rankings(slug),
      queryFn: () => getRankings(slug),
    })),
  })
  const value = results[0]?.data ? brandSentiment(results[0].data.rows) : null
  const prior = results[1]?.data ? brandSentiment(results[1].data.rows) : null
  return data(value, prior, Boolean(results[0]?.isLoading))
}

/** AI visits in the last 7 days; the previous 7 days = the 14-day total minus the last 7. */
function useTrafficKpi(): KpiData {
  const week = useGaData(7)
  const fortnight = useGaData(14)
  if (!week.connected) return { value: null, previous: null, state: 'connect' }
  const now = week.data ? aiSessions(week.data.traffic_sources) : null
  const both = fortnight.data ? aiSessions(fortnight.data.traffic_sources) : null
  const prior = now !== null && both !== null ? both - now : null
  return data(now, prior, week.isLoading || week.syncing)
}

type KpiCopy = Omit<Kpi, keyof KpiData | 'color'>

const COPY: KpiCopy[] = [
  {
    key: 'visibility',
    label: 'AI visibility',
    help: 'Share of AI answers that name you, averaged across engines.',
    unit: '%',
    changeUnit: 'pts',
    comparedWith: VS_ANALYSIS,
  },
  {
    key: 'sov',
    label: 'Share of voice',
    help: 'Your mentions as a share of all mentions of you and your tracked competitors.',
    unit: '%',
    changeUnit: 'pts',
    comparedWith: VS_ANALYSIS,
  },
  {
    key: 'citations',
    label: 'Citation share',
    help: 'Share of all links cited in AI answers that point to your site.',
    unit: '%',
    changeUnit: 'pts',
    comparedWith: VS_ANALYSIS,
  },
  {
    key: 'sentiment',
    label: 'Sentiment',
    help: 'How positively AI describes you, 0 to 100, over answers that mention you. 50 is neutral.',
    unit: '',
    changeUnit: 'pts',
    comparedWith: VS_ANALYSIS,
  },
  {
    key: 'traffic',
    label: 'AI traffic',
    help: 'Visits from AI engines in the last 7 days (Google Analytics).',
    unit: '',
    changeUnit: 'visits',
    comparedWith: 'vs previous 7 days',
  },
]

/** The five KPIs from their values, in order, with their labels, explanations and colours. */
export function buildKpis(values: KpiData[]): Kpi[] {
  return COPY.map((copy, i) => ({
    ...copy,
    color: overviewColor(i),
    ...(values[i] ?? { value: null, previous: null, state: 'empty' as const }),
  }))
}

/** The five Overview numbers, each with its previous value. */
export function useOverviewKpis(): { kpis: Kpi[]; isLoading: boolean } {
  const { runs, isLoading } = useCompletedRuns()
  const slugs = runs.slice(0, 2).map(r => r.slug)
  const [visibility, sov] = useMatrixKpis(slugs)
  const citations = useCitationKpi(slugs[0], slugs[1])
  const sentiment = useSentimentKpi(slugs)
  const traffic = useTrafficKpi()
  return { kpis: buildKpis([visibility, sov, citations, sentiment, traffic]), isLoading }
}
