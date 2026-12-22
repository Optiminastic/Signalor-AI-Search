/**
 * The Overview chart's time window: a fixed number of evenly spaced bars across
 * the last N days, each showing visibility as of that point. Pure: no React.
 */

const DAY_MS = 24 * 60 * 60 * 1000

/** The window choices: how many days, and how many bars across them. */
export const RANGE_OPTIONS = [
  { value: 7, label: '7 days', bars: 7 },
  { value: 14, label: '14 days', bars: 10 },
  { value: 30, label: '1 month', bars: 20 },
] as const

/** Opens on a month, so the chart starts with the most history. */
export const DEFAULT_RANGE_DAYS = 30

/** How many bars a window gets (one per day when the window isn't a listed option). */
export function barsFor(days: number): number {
  return RANGE_OPTIONS.find(o => o.value === days)?.bars ?? days
}

/** Whether an ISO date falls within the last `days` days of `now` (inclusive). */
export function isWithinDays(iso: string, days: number, now = new Date()): boolean {
  const at = new Date(iso).getTime()
  if (Number.isNaN(at)) return false
  return now.getTime() - at <= days * DAY_MS
}

/** The items whose `created_at` falls within the window, order kept. */
export function withinDays<T extends { created_at: string }>(
  items: T[],
  days: number,
  now = new Date(),
): T[] {
  return items.filter(item => isWithinDays(item.created_at, days, now))
}

/** The moment each bar stands for: `bars` evenly spaced points ending now, oldest first. */
export function bucketEnds(days: number, bars: number, now = new Date()): string[] {
  const step = (days * DAY_MS) / Math.max(1, bars)
  return Array.from({ length: bars }, (_, i) =>
    new Date(now.getTime() - (bars - 1 - i) * step).toISOString(),
  )
}

/**
 * Each bar's value from real analyses: the latest analysis at or before the bar's
 * moment, carried forward until the next one. Null before the first analysis, so
 * nothing is invented. `dates` (oldest first) and `values` line up.
 */
export function latestAt(dates: string[], values: number[], ends: string[]): (number | null)[] {
  const times = dates.map(d => new Date(d).getTime())
  return ends.map(end => {
    const at = new Date(end).getTime()
    let found: number | null = null
    times.forEach((t, i) => {
      if (t <= at) found = values[i] ?? found
    })
    return found
  })
}

/**
 * Each bar's value for sample data: a straight line between the surrounding points,
 * so the preview reads smoothly at any range. Clamps to the first and last points.
 */
export function smoothAt(dates: string[], values: number[], ends: string[]): number[] {
  const times = dates.map(d => new Date(d).getTime())
  return ends.map(end => {
    const at = new Date(end).getTime()
    const next = times.findIndex(t => t >= at)
    if (next <= 0) return values[next === 0 ? 0 : values.length - 1] ?? 0
    const [t0, t1] = [times[next - 1] ?? at, times[next] ?? at]
    const [v0, v1] = [values[next - 1] ?? 0, values[next] ?? 0]
    const t = t1 === t0 ? 1 : (at - t0) / (t1 - t0)
    return Math.round((v0 + (v1 - v0) * t) * 10) / 10
  })
}
