'use client'

import { engineBreakdown, type EngineEntry } from '@/features/catalyst/overview-engines'
import {
  analysisLabels,
  leaderboard,
  niceMax,
  trendSeries,
  type LeaderEntry,
  type PlayerSeries,
} from '@/features/catalyst/overview-metrics'
import { useCompletedRuns } from '@/hooks/useCompletedRuns'
import { useRunMatrices } from '@/hooks/useRunMatrices'

export interface CompetitorTrend {
  /** Brand + top competitors, one point per analysis (oldest first). */
  series: PlayerSeries[]
  /** The analysis date under each point (with the time when two share a day). */
  labels: string[]
  /** Top of the stacked chart's axis, fitted to the tallest bar. */
  yMax: number
  /** Everyone in the latest analysis, ranked, with their previous value. */
  leaders: LeaderEntry[]
  /** Your visibility per engine in the latest analysis, with rank and change. */
  engines: EngineEntry[]
  analyses: number
  isLoading: boolean
  isError: boolean
}

/** Visibility of the brand and its competitors across the last `limit` completed analyses. */
export function useCompetitorTrend(limit?: number): CompetitorTrend {
  const { runs, isLoading: runsLoading } = useCompletedRuns(limit)
  const oldestFirst = [...runs].reverse()
  const { matrices, isLoading, isError } = useRunMatrices(oldestFirst.map(r => r.slug))
  const loaded = matrices.filter((m): m is NonNullable<typeof m> => Boolean(m))
  const complete = loaded.length === matrices.length
  const series = complete ? trendSeries(loaded) : []
  const totals = (series[0]?.points ?? []).map((_, i) =>
    series.reduce((sum, s) => sum + (s.points[i] ?? 0), 0),
  )
  return {
    series,
    labels: analysisLabels(oldestFirst.map(r => r.created_at)),
    yMax: niceMax([{ points: totals }]),
    leaders: leaderboard(loaded.at(-1), loaded.at(-2), series),
    engines: engineBreakdown(loaded.at(-1), loaded.at(-2)),
    analyses: runs.length,
    isLoading: runsLoading || isLoading,
    isError,
  }
}
