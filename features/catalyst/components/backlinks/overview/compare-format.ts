import type { CompareRow } from '@/lib/api/backlinkExplorer'

/** One colour per domain, fixed by position: you first (brand red), then competitors. */
export const SERIES = ['#e04a3d', '#3B82F6', '#8B5CF6', '#D97706', '#0D9488']

export function seriesColor(index: number): string {
  return SERIES[index % SERIES.length]
}

/** The union of months across domains, oldest first. */
export function allMonths(rows: CompareRow[]): string[] {
  return [...new Set(rows.flatMap(r => r.history.map(h => h.month)))].sort()
}

/** Follow vs nofollow/sponsored/UGC, capped at the backlink total. */
export function followSplit(row: CompareRow): { follow: number; other: number } {
  const a = row.summary.link_attributes
  const total = row.summary.backlinks
  const other = Math.min(total, (a.nofollow ?? 0) + (a.sponsored ?? 0) + (a.ugc ?? 0))
  return { follow: total - other, other }
}

/** Evenly spaced axis ticks from 0 to a rounded maximum. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0]
  const raw = max / count
  const step = 10 ** Math.floor(Math.log10(raw))
  const nice = [1, 2, 2.5, 5, 10].map(m => m * step).find(s => s >= raw) ?? raw
  return Array.from({ length: count + 1 }, (_, i) => Math.round(i * nice * 100) / 100)
}

/** A domain shortened for a narrow column header: no "www." or extension, at most 12 letters. */
export function shortDomain(domain: string): string {
  const name = domain.replace(/^www\./, '').split('.')[0] ?? domain
  return name.length > 12 ? `${name.slice(0, 11)}…` : name
}

const MIN_LEFT_PAD = 40
const LABEL_CHAR_WIDTH = 6 // px per character at the axis' 10px font
const LABEL_GAP = 6 // space between a label and the axis line

/** Space the Y-axis labels need on the left, so a label like "100,000" is never clipped. */
export function leftPad(ticks: number[]): number {
  const widest = Math.max(0, ...ticks.map(t => t.toLocaleString('en-US').length))
  return Math.max(MIN_LEFT_PAD, widest * LABEL_CHAR_WIDTH + LABEL_GAP)
}
