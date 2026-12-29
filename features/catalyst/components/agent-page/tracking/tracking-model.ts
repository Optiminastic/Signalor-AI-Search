import type { Slice } from '@/features/catalyst/components/agent-page/charts/chart-model'
import {
  latestFor,
  positionMove,
  seriesFor,
  type TrackingTab,
} from '@/features/catalyst/components/agent-page/tracking/tracking-data'
import { BLUE, GREEN, NEG, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { BrandMention, RankTracking } from '@/lib/api/agent-mode-rank-tracking'

/**
 * The numbers behind the Tracking tab's tiles and charts: where the brand's own
 * keywords rank on Google, how they moved, where the brand stands against its
 * competitors, and how this week's mentions read. Pure, so the counts are unit tested.
 */

const MUTED = 'var(--cat-ink-3)'
const NOT_RANKING = 'none'

/** Google position bands, best first; `upTo` is the last position each band holds. */
const BANDS: { key: string; label: string; color: string; upTo: number }[] = [
  { key: 'top3', label: 'Top 3', color: GREEN, upTo: 3 },
  { key: 'top10', label: '4 to 10', color: BLUE, upTo: 10 },
  { key: 'top20', label: '11 to 20', color: PURPLE, upTo: 20 },
  { key: 'beyond', label: 'Beyond 20', color: YELLOW, upTo: Number.POSITIVE_INFINITY },
]

type Cell = { now: number | null; before: number | null }

/** The brand's own cell in each row of this week's positions; [] when no brand is set. */
function brandCells(report: RankTracking): Cell[] {
  const brand = report.players.find(player => player.isBrand)
  if (!brand) return []
  return report.seo.latest.map(row => row.domains[brand.domain] ?? { now: null, before: null })
}

function bandOf(position: number | null): string {
  if (!position) return NOT_RANKING
  return BANDS.find(band => position <= band.upTo)?.key ?? NOT_RANKING
}

/**
 * The brand's checked keywords by Google position band. Every band is listed, so the
 * legend never jumps; [] when no keyword has been checked yet.
 */
export function positionBands(report: RankTracking): Slice[] {
  const cells = brandCells(report)
  if (cells.length === 0) return []
  const counts = new Map<string, number>()
  for (const cell of cells) {
    const band = bandOf(cell.now)
    counts.set(band, (counts.get(band) ?? 0) + 1)
  }
  const ranking = BANDS.map(({ key, label, color }) => ({
    key,
    label,
    color,
    count: counts.get(key) ?? 0,
  }))
  const none = { key: NOT_RANKING, label: 'Not in the top 100', color: MUTED }
  return [...ranking, { ...none, count: counts.get(NOT_RANKING) ?? 0 }]
}

/** How many of the brand's keywords moved up and down on Google since last week. */
export function keywordMoves(report: RankTracking): { up: number; down: number } {
  const moves = brandCells(report).map(cell => positionMove(cell.now, cell.before))
  return {
    up: moves.filter(move => move === 'up').length,
    down: moves.filter(move => move === 'down').length,
  }
}

/** The brand's count of keywords in Google's top 10, week by week, oldest first. */
export function topTenTrend(report: RankTracking): number[] {
  const brand = report.players.find(player => player.isBrand)
  if (!brand) return []
  return report.seo.weeks.map(week => week.domains[brand.domain]?.top10 ?? 0)
}

/** The brand's average Google position in the latest week; null when it has none. */
export function averagePosition(report: RankTracking): number | null {
  const brand = report.players.find(player => player.isBrand)
  const week = report.seo.weeks[report.seo.weeks.length - 1]
  const average = brand ? week?.domains[brand.domain]?.average : null
  return average ? Math.round(average) : null
}

export interface Standing {
  /** The brand's share this week (0-100), and its change in points since last week. */
  share: number
  change: number | null
  /** The brand's share week by week, oldest first. */
  trend: number[]
  /** The brand's place among everyone tracked: 1 is the largest share. */
  rank: number
  players: number
  /** The competitor with the largest share this week; null when none is tracked. */
  rival: { name: string; share: number } | null
}

/** Where the brand stands against its competitors on one tab; null before the first week. */
export function standing(tab: TrackingTab, report: RankTracking): Standing | null {
  const latest = latestFor(tab, report)
  const index = latest.findIndex(row => row.player.isBrand)
  const trend = index >= 0 ? (seriesFor(tab, report)[index]?.points ?? []) : []
  if (trend.length === 0) return null
  const own = latest[index]
  const rivals = latest.filter(row => !row.player.isBrand).sort((a, b) => b.now - a.now)
  return {
    share: own.now,
    change: own.change,
    trend,
    rank: 1 + rivals.filter(row => row.now > own.now).length,
    players: latest.length,
    rival: rivals[0] ? { name: rivals[0].player.name, share: rivals[0].now } : null,
  }
}

export const SENTIMENT_COLOR: Record<BrandMention['sentiment'], string> = {
  positive: GREEN,
  neutral: MUTED,
  negative: NEG,
}

/** This week's mentions of one player by how they read; [] when there were none. */
export function sentimentSplit(report: RankTracking, domain: string): Slice[] {
  const week = report.brand.weeks[report.brand.weeks.length - 1]
  const counts = week?.domains[domain]
  if (!counts || counts.mentions <= 0) return []
  const neutral = Math.max(0, counts.mentions - counts.positive - counts.negative)
  return [
    { key: 'positive', label: 'Positive', count: counts.positive, color: SENTIMENT_COLOR.positive },
    { key: 'neutral', label: 'Neutral', count: neutral, color: SENTIMENT_COLOR.neutral },
    { key: 'negative', label: 'Negative', count: counts.negative, color: SENTIMENT_COLOR.negative },
  ]
}
