'use client'

import { rowVisibility, trendSeries, type PlayerSeries } from '@/features/catalyst/overview-metrics'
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
  /** The analysis date under each point. */
  labels: string[]
  /** Everyone in the latest analysis, by visibility (for the one-analysis state). */
  latest: RankedPlayer[]
  analyses: number
  isLoading: boolean
  isError: boolean
}

const DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })

/** Visibility of the brand and its competitors across the last completed analyses. */
export function useCompetitorTrend(): CompetitorTrend {
  const { runs, isLoading: runsLoading } = useCompletedRuns()
  const oldestFirst = [...runs].reverse()
  const { matrices, isLoading, isError } = useRunMatrices(oldestFirst.map(r => r.slug))
  const loaded = matrices.filter((m): m is NonNullable<typeof m> => Boolean(m))
  const complete = loaded.length === matrices.length
  const newest = loaded[loaded.length - 1]
  return {
    series: complete ? trendSeries(loaded) : [],
    labels: oldestFirst.map(r => DATE.format(new Date(r.created_at))),
    latest: (newest?.rows ?? [])
      .map(r => ({ name: r.name, visibility: rowVisibility(r), isBrand: r.is_brand }))
      .sort((a, b) => b.visibility - a.visibility),
    analyses: runs.length,
    isLoading: runsLoading || isLoading,
    isError,
  }
}
