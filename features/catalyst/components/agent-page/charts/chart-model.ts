/**
 * Shared pieces of the Workspace's charts: a coloured share of a whole (a donut
 * slice, a tick-meter segment and its legend row) and a count per day (a bar).
 * Pure, so the counts and the chart geometry are unit tested.
 */

const DAY_MS = 86_400_000
const PERCENT = 100

/** One coloured share of a whole: a donut slice, a bar segment and its legend row. */
export interface Slice {
  key: string
  label: string
  count: number
  color: string
}

export function total(slices: Slice[]): number {
  return slices.reduce((sum, slice) => sum + slice.count, 0)
}

/** A slice's share of the whole as a whole percent; 0 when there is nothing. */
export function share(slice: Slice, slices: Slice[]): number {
  const all = total(slices)
  return all > 0 ? Math.round((slice.count / all) * PERCENT) : 0
}

/** The count of the slice with this key; 0 when there is none. */
export function countOf(slices: Slice[], key: string): number {
  return slices.find(slice => slice.key === key)?.count ?? 0
}

export interface DayCount {
  /** ISO day, e.g. "2026-12-25". */
  day: string
  count: number
}

function isoDay(time: number): string {
  return new Date(time).toISOString().slice(0, 10)
}

/**
 * How many of the given moments (ISO date-times) fall on each of the last `days`
 * days up to `today` (an ISO day), oldest first. Days with nothing are kept at 0,
 * so a chart shows the quiet days too.
 */
export function countByDay(moments: string[], today: string, days: number): DayCount[] {
  const end = Date.parse(`${today}T00:00:00Z`)
  const counts = new Map<string, number>()
  for (const moment of moments) {
    const day = moment.slice(0, 10)
    counts.set(day, (counts.get(day) ?? 0) + 1)
  }
  return Array.from({ length: days }, (_, index) => {
    const day = isoDay(end - (days - 1 - index) * DAY_MS)
    return { day, count: counts.get(day) ?? 0 }
  })
}

export interface Arc {
  key: string
  color: string
  /** Where the arc starts along the ring, and how long it is, in the ring's own units. */
  start: number
  length: number
}

/** Each slice as an arc of a ring with the given circumference; empty slices get no arc. */
export function donutArcs(slices: Slice[], circumference: number): Arc[] {
  const all = total(slices)
  let start = 0
  return slices.flatMap(slice => {
    const length = all > 0 ? (slice.count / all) * circumference : 0
    const arc = { key: slice.key, color: slice.color, start, length }
    start += length
    return length > 0 ? [arc] : []
  })
}

const NICE_STEPS = [1, 2, 5, 10]
const TEN = 10

/** The next round number at or above `value` (1, 2, 5, 10, 20, 50, ...), so an axis ends on a clean tick. */
export function niceMax(value: number): number {
  if (value <= 1) return 1
  const magnitude = TEN ** Math.floor(Math.log10(value))
  const step = NICE_STEPS.find(candidate => candidate * magnitude >= value) ?? TEN
  return step * magnitude
}

/** The axis ticks from the top down, ending at 0: `lines` gaps, so `lines + 1` values. */
export function axisTicks(max: number, lines: number): number[] {
  return Array.from({ length: lines + 1 }, (_, index) => (max * (lines - index)) / lines)
}

export interface Point {
  x: number
  y: number
}

const HALF = 2

/**
 * A smooth line through the points, as an SVG path. Each curve's control points sit
 * level with its ends, so the line never dips below a value or overshoots a peak.
 */
export function smoothPath(points: Point[]): string {
  if (points.length === 0) return ''
  const [first, ...rest] = points
  let path = `M ${String(first.x)} ${String(first.y)}`
  let previous = first
  for (const point of rest) {
    const middle = (previous.x + point.x) / HALF
    path += ` C ${String(middle)} ${String(previous.y)}, ${String(middle)} ${String(point.y)}, ${String(point.x)} ${String(point.y)}`
    previous = point
  }
  return path
}
