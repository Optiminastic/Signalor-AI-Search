'use client'

import { useQueries } from '@tanstack/react-query'

import {
  aiSessions,
  brandSentiment,
  brandVisibility,
  percentChange,
  pointsChange,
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
  /** What the number means, shown on hover/focus. */
  help: string
  value: number | null
  unit: '%' | ''
  /** Since the previous analysis (or the previous 7 days for traffic); null hides it. */
  change: { value: number; unit: 'pts' | '%' } | null
  state: KpiState
}

type KpiFields = Omit<Kpi, 'key' | 'label' | 'help' | 'unit'>

function fields(value: number | null, change: Kpi['change'], loading: boolean): KpiFields {
  if (loading) return { value: null, change: null, state: 'loading' }
  return {
    value,
    change: value === null ? null : change,
    state: value === null ? 'empty' : 'ready',
  }
}

function pts(value: number | null): Kpi['change'] {
  return value === null ? null : { value, unit: 'pts' }
}

function useMatrixKpis(slugs: string[]): [KpiFields, KpiFields] {
  const { matrices, isLoading } = useRunMatrices(slugs)
  const [now, before] = matrices
  const visibility = brandVisibility(now)
  const sov = shareOfVoice(now)
  return [
    fields(visibility, pts(pointsChange(visibility, brandVisibility(before))), isLoading),
    fields(sov, pts(pointsChange(sov, shareOfVoice(before))), isLoading),
  ]
}

function useCitationKpi(current?: string, previous?: string): KpiFields {
  const now = useCitations(current)
  const before = useCitations(previous)
  const value = now.data && now.data.total > 0 ? now.data.brandPct : null
  const prior = before.data && before.data.total > 0 ? before.data.brandPct : null
  return fields(value, pts(pointsChange(value, prior)), now.isLoading)
}

function useSentimentKpi(slugs: string[]): KpiFields {
  const results = useQueries({
    queries: slugs.map(slug => ({
      queryKey: queryKeys.catalyst.rankings(slug),
      queryFn: () => getRankings(slug),
    })),
  })
  const value = results[0]?.data ? brandSentiment(results[0].data.rows) : null
  const prior = results[1]?.data ? brandSentiment(results[1].data.rows) : null
  return fields(value, pts(pointsChange(value, prior)), Boolean(results[0]?.isLoading))
}

function useTrafficKpi(): KpiFields {
  const week = useGaData(7)
  const fortnight = useGaData(14)
  if (!week.connected) return { value: null, change: null, state: 'connect' }
  const now = week.data ? aiSessions(week.data.traffic_sources) : null
  const both = fortnight.data ? aiSessions(fortnight.data.traffic_sources) : null
  const prior = now !== null && both !== null ? both - now : null
  const change = percentChange(now, prior)
  return fields(
    now,
    change === null ? null : { value: change, unit: '%' },
    week.isLoading || week.syncing,
  )
}

/** The five Overview numbers, each compared with the previous analysis. */
export function useOverviewKpis(): { kpis: Kpi[]; isLoading: boolean } {
  const { runs, isLoading } = useCompletedRuns()
  const slugs = runs.slice(0, 2).map(r => r.slug)
  const [visibility, sov] = useMatrixKpis(slugs)
  const citations = useCitationKpi(slugs[0], slugs[1])
  const sentiment = useSentimentKpi(slugs)
  const traffic = useTrafficKpi()
  const kpis: Kpi[] = [
    {
      key: 'visibility',
      label: 'AI visibility',
      help: 'Share of AI answers that name you, averaged across engines.',
      unit: '%',
      ...visibility,
    },
    {
      key: 'sov',
      label: 'Share of voice',
      help: 'Your mentions as a share of all mentions of you and your tracked competitors.',
      unit: '%',
      ...sov,
    },
    {
      key: 'citations',
      label: 'Citation share',
      help: 'Share of all links cited in AI answers that point to your site.',
      unit: '%',
      ...citations,
    },
    {
      key: 'sentiment',
      label: 'Sentiment score',
      help: 'How positively AI describes you, 0 to 100, over answers that mention you. 50 is neutral.',
      unit: '',
      ...sentiment,
    },
    {
      key: 'traffic',
      label: 'AI traffic',
      help: 'Visits from AI engines in the last 7 days (Google Analytics).',
      unit: '',
      ...traffic,
    },
  ]
  return { kpis, isLoading }
}
