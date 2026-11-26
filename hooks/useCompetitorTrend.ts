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
import { barsFor, bucketEnds, latestAt, withinDays } from '@/features/catalyst/overview-range'
import { useCompletedRuns } from '@/hooks/useCompletedRuns'
import { useRunMatrices } from '@/hooks/useRunMatrices'

export interface CompetitorTrend {
  /** Brand + top competitors, one point per bar (oldest first). */
  series: PlayerSeries[]
  /** The date under each bar (with the time when two share a day). */
  labels: string[]
  /** Top of the stacked chart's axis, fitted to the tallest bar. */
  yMax: number
  /** Everyone in the latest analysis, ranked, with their previous value. */
  leaders: LeaderEntry[]
  /** Your visibility per engine in the latest analysis, with rank and change. */
  engines: EngineEntry[]
  /** Analyses in the chart's window. */
  analyses: number
  /** All completed analyses, whatever the window. */
  totalAnalyses: number
  isLoading: boolean
  isError: boolean
}

/** Totals per bar, for fitting the stacked chart's axis. */
function stackTotals(series: PlayerSeries[]): number[] {
  return (series[0]?.points ?? []).map((_, i) =>
    series.reduce((sum, s) => sum + (s.points[i] ?? 0), 0),
  )
}

/**
 * Visibility of the brand and its competitors. With a window (`days`), the chart has a
 * fixed number of evenly spaced bars across it (see RANGE_OPTIONS), each showing the
 * latest analysis as of that moment; bars before the first analysis are empty. The
 * leaderboard and engine numbers always compare the latest analysis with the one before.
 */
export function useCompetitorTrend(days?: number): CompetitorTrend {
  const { runs, isLoading: runsLoading } = useCompletedRuns()
  const oldestFirst = [...runs].reverse()
  const { matrices, isLoading, isError } = useRunMatrices(oldestFirst.map(r => r.slug))
  const loaded = matrices.filter((m): m is NonNullable<typeof m> => Boolean(m))
  const allSeries = loaded.length === matrices.length ? trendSeries(loaded) : []
  const dates = oldestFirst.map(r => r.created_at)
  const ends = days === undefined ? dates : bucketEnds(days, barsFor(days))
  const series =
    days === undefined
      ? allSeries
      : allSeries.map(s => ({ ...s, points: latestAt(dates, s.points, ends).map(v => v ?? 0) }))
  return {
    series,
    labels: analysisLabels(ends),
    yMax: niceMax([{ points: stackTotals(series) }]),
    leaders: leaderboard(loaded.at(-1), loaded.at(-2), allSeries),
    engines: engineBreakdown(loaded.at(-1), loaded.at(-2)),
    analyses: days === undefined ? runs.length : withinDays(runs, days).length,
    totalAnalyses: runs.length,
    isLoading: runsLoading || isLoading,
    isError,
  }
}
