import { overviewColor } from '@/features/catalyst/constants'
import { answerEngineOf } from '@/features/catalyst/live-visitors'
import type { VisibilityMatrix } from '@/lib/api/prompts'

/**
 * Pure calculations behind the Overview. No React, no fetching.
 *
 * Visibility comes from the competitor matrix: for each player, the % of AI
 * answers that name it, per engine. A player's visibility is the mean of its
 * engine cells, so the brand's KPI and its line on the trend chart always agree.
 */

type MatrixRow = VisibilityMatrix['rows'][number]

/** How many competitors the trend chart shows next to the brand. */
export const TREND_COMPETITORS = 4

/** Mean of a player's engine cells (0 when it has none). */
export function rowVisibility(row: MatrixRow): number {
  const values = Object.values(row.cells)
  return values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : 0
}

/** The brand's visibility (0-100), or null when the matrix has no brand row. */
export function brandVisibility(matrix: VisibilityMatrix | undefined): number | null {
  const brand = matrix?.rows.find(r => r.is_brand)
  return brand ? rowVisibility(brand) : null
}

/**
 * The brand's share of all mentions among itself and its tracked competitors
 * (0-100). Null when no player is mentioned at all, since there is nothing to share.
 */
export function shareOfVoice(matrix: VisibilityMatrix | undefined): number | null {
  const brand = matrix?.rows.find(r => r.is_brand)
  if (!matrix || !brand) return null
  const total = matrix.rows.reduce((sum, r) => sum + rowVisibility(r), 0)
  return total > 0 ? (rowVisibility(brand) / total) * 100 : null
}

/** The brand row's sentiment (0-100), or null when no answer mentions the brand. */
export function brandSentiment(
  rows: { is_you: boolean; sentiment?: number | null }[],
): number | null {
  return rows.find(r => r.is_you)?.sentiment ?? null
}

/** Sessions referred by AI answer engines (Google and Bing excluded). */
export function aiSessions(sources: { source: string; sessions: number }[]): number {
  return sources.reduce((sum, s) => sum + (answerEngineOf(s.source) ? s.sessions : 0), 0)
}

/** Difference in percentage points, to one decimal; null when either side is missing. */
export function pointsChange(current: number | null, previous: number | null): number | null {
  if (current === null || previous === null) return null
  return Math.round((current - previous) * 10) / 10
}

/** Relative change in %, to one decimal; null when there is no usable previous value. */
export function percentChange(current: number | null, previous: number | null): number | null {
  if (current === null || previous === null || previous === 0) return null
  return Math.round(((current - previous) / previous) * 1000) / 10
}

export interface PlayerSeries {
  key: string
  label: string
  /** The brand's site, for its logo; empty when unknown. */
  domain: string
  color: string
  points: number[]
  isBrand: boolean
}

function playerKey(row: MatrixRow): string {
  return (row.domain || row.name).toLowerCase()
}

/** Visibility of one player across the runs (oldest first); null if it's missing from any run. */
function pointsFor(key: string, runs: VisibilityMatrix[]): number[] | null {
  const points: number[] = []
  for (const run of runs) {
    const row = run.rows.find(r => playerKey(r) === key)
    if (!row) return null
    points.push(Math.round(rowVisibility(row) * 10) / 10)
  }
  return points
}

/**
 * The brand plus the top competitors by latest visibility, one point per run
 * (runs oldest first). Only players present in every run are drawn, so no line
 * ever has a gap or an invented value.
 */
export function trendSeries(
  runs: VisibilityMatrix[],
  competitors = TREND_COMPETITORS,
): PlayerSeries[] {
  const latest = runs[runs.length - 1]
  if (!latest) return []
  const ranked = [...latest.rows].sort((a, b) => rowVisibility(b) - rowVisibility(a))
  const series: PlayerSeries[] = []
  for (const row of ranked) {
    const isBrand = row.is_brand
    if (!isBrand && series.filter(s => !s.isBrand).length >= competitors) continue
    const points = pointsFor(playerKey(row), runs)
    if (!points) continue
    series.push({
      key: playerKey(row),
      label: row.name,
      domain: row.domain,
      color: '',
      points,
      isBrand,
    })
  }
  // Brand first, then competitors by latest visibility; colours follow that order.
  return series
    .sort((a, b) => Number(b.isBrand) - Number(a.isBrand))
    .map((s, i) => ({ ...s, color: overviewColor(i) }))
}

/** Top-of-axis values whose quarters are whole numbers (0, 1, 2, 3, 4 / 0, 5, 10, 15, 20 …). */
const NICE_MAX = [4, 8, 20, 40, 60, 80, 100]
/**
 * Axis tops past 100. Only a stack goes there: the stacked chart adds every player's
 * visibility, so five brands that each appear in many answers can total 190%, and an
 * axis capped at 100 cut the upper segments off entirely.
 */
const NICE_MAX_STACKED = [120, 160, 200, 300, 400, 500]

/** The smallest "nice" axis top that leaves a little headroom over the highest point. */
export function niceMax(series: { points: number[] }[]): number {
  const highest = Math.max(0, ...series.flatMap(s => s.points))
  // A percentage that fits in 100 keeps the 0-100 axis, headroom or not.
  if (highest <= 100) return NICE_MAX.find(n => n >= highest * 1.1) ?? 100
  // Beyond the list: the next hundred (its quarters are still whole numbers).
  return NICE_MAX_STACKED.find(n => n >= highest * 1.1) ?? Math.ceil((highest * 1.1) / 100) * 100
}

const DAY = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })
const DAY_TIME = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** One label per analysis; analyses on the same day also show the time, so no two read alike. */
export function analysisLabels(isoDates: string[]): string[] {
  const days = isoDates.map(d => DAY.format(new Date(d)))
  return isoDates.map((d, i) =>
    days.indexOf(days[i] ?? '') === days.lastIndexOf(days[i] ?? '')
      ? (days[i] ?? '')
      : DAY_TIME.format(new Date(d)),
  )
}

export interface LeaderEntry {
  key: string
  name: string
  /** The brand's site, for its logo; empty when unknown. */
  domain: string
  isBrand: boolean
  /** Visibility in the latest analysis (0-100). */
  value: number
  /** Visibility in the analysis before; null when the brand wasn't in it. */
  previous: number | null
  color: string
  /** The counts behind `value`: answers that name the brand, of all tracked answers. */
  named?: number
  of?: number
}

/** Brands outside the chart's series get a neutral dot. */
const NEUTRAL = '#a1a1aa'

/**
 * Everyone in the latest analysis, ranked by visibility, with their value in the
 * analysis before. Colours match the chart's series where the brand is drawn.
 */
export function leaderboard(
  latest: VisibilityMatrix | undefined,
  previous: VisibilityMatrix | undefined,
  series: PlayerSeries[],
): LeaderEntry[] {
  if (!latest) return []
  const before = new Map((previous?.rows ?? []).map(r => [playerKey(r), rowVisibility(r)]))
  const colors = new Map(series.map(s => [s.key, s.color]))
  return latest.rows
    .map(row => {
      const key = playerKey(row)
      const round = (v: number): number => Math.round(v * 10) / 10
      const prior = before.get(key)
      return {
        key,
        name: row.name,
        domain: row.domain,
        isBrand: row.is_brand,
        value: round(rowVisibility(row)),
        previous: prior === undefined ? null : round(prior),
        color: colors.get(key) ?? NEUTRAL,
      }
    })
    .sort((a, b) => b.value - a.value)
}
