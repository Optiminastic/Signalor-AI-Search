/**
 * Sample data for the Overview, used only when NEXT_PUBLIC_OVERVIEW_DEMO is 'true'
 * (design previews). The page labels it "Sample data"; production never sets the flag.
 */
import { readinessKpi, withReadiness } from '@/features/catalyst/ai-readiness'
import { overviewColor } from '@/features/catalyst/constants'
import { DEMO_ENGINES } from '@/features/catalyst/overview-demo-sections'
import {
  analysisLabels,
  niceMax,
  type LeaderEntry,
  type PlayerSeries,
} from '@/features/catalyst/overview-metrics'
import { barsFor, bucketEnds, smoothAt } from '@/features/catalyst/overview-range'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { buildKpis, type Kpi } from '@/hooks/useOverviewKpis'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const ANALYSES = 12

/** Weekly visibility per brand, oldest first: you climbing, rivals steady, slipping, rising and flat. */
const PLAYERS: [string, number[], boolean][] = [
  ['Signalor', [6.1, 7.4, 8.2, 9.8, 11.3, 12.1, 13.6, 15.2, 16.4, 17.9, 19.4, 21.2], true],
  ['Profound', [22.4, 23.1, 22.8, 23.6, 24.2, 23.9, 24.8, 24.1, 23.7, 24.5, 23.9, 24.3], false],
  ['Otterly', [15.8, 15.2, 15.6, 14.9, 14.1, 14.4, 13.6, 13.1, 12.8, 12.2, 11.9, 11.4], false],
  ['Peec AI', [8.3, 8.9, 9.4, 9.1, 10.2, 10.8, 10.6, 11.4, 11.9, 12.3, 12.8, 13.1], false],
  ['Rankscale', [5.2, 4.9, 5.4, 5.1, 4.8, 5.3, 5.0, 4.7, 5.1, 4.9, 5.2, 4.8], false],
]

/** Brands in the leaderboard but not drawn in the chart (outside the top four): latest, previous. */
const DOMAINS: Record<string, string> = {
  Signalor: 'signalor.ai',
  Profound: 'tryprofound.com',
  Otterly: 'otterly.ai',
  'Peec AI': 'peec.ai',
  Rankscale: 'rankscale.ai',
  'Scrunch AI': 'scrunchai.com',
  AthenaHQ: 'athenahq.ai',
}

const ALSO_RANKED: [string, number, number][] = [
  ['Scrunch AI', 4.1, 3.6],
  ['AthenaHQ', 2.9, 3.3],
]

function demoLeaders(series: PlayerSeries[]): LeaderEntry[] {
  const drawn = series.map(s => ({
    key: s.key,
    name: s.label,
    domain: DOMAINS[s.label] ?? '',
    isBrand: s.isBrand,
    value: s.points.at(-1) ?? 0,
    previous: s.points.at(-2) ?? null,
    color: s.color,
  }))
  const others = ALSO_RANKED.map(([name, value, previous]) => ({
    key: name.toLowerCase(),
    name,
    domain: DOMAINS[name] ?? '',
    isBrand: false,
    value,
    previous,
    color: '#a1a1aa',
  }))
  return [...drawn, ...others].sort((a, b) => b.value - a.value)
}

/** The analysis dates: weekly, the newest one this week. */
export function demoDates(now = new Date()): string[] {
  return Array.from({ length: ANALYSES }, (_, i) =>
    new Date(now.getTime() - (ANALYSES - 1 - i) * WEEK_MS).toISOString(),
  )
}

/** The chart's sample series: evenly spaced bars across the last `days` days, smoothed. */
export function demoTrend(days: number, now = new Date()): CompetitorTrend {
  const dates = demoDates(now)
  const ends = bucketEnds(days, barsFor(days), now)
  const full: PlayerSeries[] = PLAYERS.map(([label, points, isBrand], i) => ({
    key: label.toLowerCase(),
    label,
    domain: DOMAINS[label] ?? '',
    isBrand,
    color: overviewColor(i),
    points,
  }))
  const series = full.map(s => ({ ...s, points: smoothAt(dates, s.points, ends) }))
  const totals = (series[0]?.points ?? []).map((_, i) =>
    series.reduce((sum, s) => sum + (s.points[i] ?? 0), 0),
  )
  return {
    series,
    labels: analysisLabels(ends),
    yMax: niceMax([{ points: totals }]),
    leaders: demoLeaders(full),
    engines: DEMO_ENGINES,
    analyses: ends.length,
    totalAnalyses: ANALYSES,
    isLoading: false,
    isError: false,
  }
}

/** The six sample KPIs: the five measured ones with a previous value, then AI readiness. */
export function demoKpis(): Kpi[] {
  const measured = buildKpis([
    { value: 21.2, previous: 19.4, state: 'ready' },
    { value: 28.4, previous: 26.1, state: 'ready' },
    { value: 9.6, previous: 10.3, state: 'ready' },
    { value: 74, previous: 69, state: 'ready' },
    { value: 1284, previous: 1093, state: 'ready' },
  ])
  const readiness = readinessKpi(undefined, false)
  return withReadiness(measured, { ...readiness, value: 68, state: 'ready' })
}
