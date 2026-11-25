'use client'

import {
  analysisLabels,
  niceMax,
  rowVisibility,
  trendSeries,
  type PlayerSeries,
} from '@/features/catalyst/overview-metrics'
import { useCompletedRuns } from '@/hooks/useCompletedRuns'
import { useRunMatrices } from '@/hooks/useRunMatrices'

export interface RankedPlayer {
  name: string
  visibility: number
  isBrand: boolean
}

interface CompetitorTrend {
  /** Brand + top competitors, one point per analysis (oldest first). */
  series: PlayerSeries[]
  /** The analysis date under each point (with the time when two share a day). */
  labels: string[]
  /** Top of the chart's axis, fitted to the data. */
  yMax: number
  /** Everyone in the latest analysis, by visibility (for the one-analysis state). */
  latest: RankedPlayer[]
  analyses: number
  isLoading: boolean
  isError: boolean
}

/** Visibility of the brand and its competitors across the last completed analyses. */
export function useCompetitorTrend(): CompetitorTrend {
  const { runs, isLoading: runsLoading } = useCompletedRuns()
  const oldestFirst = [...runs].reverse()
  const { matrices, isLoading, isError } = useRunMatrices(oldestFirst.map(r => r.slug))
  const loaded = matrices.filter((m): m is NonNullable<typeof m> => Boolean(m))
  const complete = loaded.length === matrices.length
  const newest = loaded[loaded.length - 1]
  const series = complete ? trendSeries(loaded) : []
  return {
    series,
    labels: analysisLabels(oldestFirst.map(r => r.created_at)),
    yMax: niceMax(series),
    latest: (newest?.rows ?? [])
      .map(r => ({ name: r.name, visibility: rowVisibility(r), isBrand: r.is_brand }))
      .sort((a, b) => b.visibility - a.visibility),
    analyses: runs.length,
    isLoading: runsLoading || isLoading,
    isError,
  }
}
