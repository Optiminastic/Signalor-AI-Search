import {
  countByDay,
  type DayCount,
  type Slice,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import { coveredDays } from '@/features/catalyst/components/agent-page/overview/overview-model'
import { BLUE, GREEN, NEG, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { ActivityEntry } from '@/lib/api/agent-mode-activity'

/**
 * The numbers behind the Activity tab's summary: the loaded log entries split by
 * kind of work and by how they ended, and counted per day. Every figure is counted
 * from the entries the log has loaded, never from a longer period than they cover.
 * Pure, so the counts are unit tested.
 */

const MUTED = 'var(--cat-ink-3)'
/** The board's own teal and pink (BoardTabs), so six kinds of work get six colours. */
const TEAL = '#0d9488'
const PINK = '#e1306c'

/** The most days the daily chart shows. */
export const CHART_DAYS = 14
/** Fewer days than this is not a chart worth drawing. */
export const MIN_CHART_DAYS = 3

interface Kind {
  key: string
  label: string
  color: string
}

/** The log's categories in the filter's order (ranking-be `services/activity.py`). */
const CATEGORIES: Kind[] = [
  { key: 'articles', label: 'Articles', color: BLUE },
  { key: 'guest', label: 'Guest posts', color: PURPLE },
  { key: 'keywords', label: 'Keywords', color: GREEN },
  { key: 'social', label: 'Social', color: PINK },
  { key: 'site', label: 'Your site', color: TEAL },
  { key: 'outreach', label: 'Outreach', color: YELLOW },
]
const OTHER_CATEGORY: Kind = { key: 'other', label: 'Other', color: MUTED }

/** How a logged action ended (be `AgentActionLog.Outcome`). */
const OUTCOMES: Kind[] = [
  { key: 'succeeded', label: 'Went through', color: GREEN },
  { key: 'failed', label: 'Failed', color: NEG },
  { key: 'blocked', label: 'Stopped by a safety rule', color: YELLOW },
  { key: 'dry_run', label: 'Test only, not sent', color: BLUE },
]
const OTHER_OUTCOME: Kind = { key: 'other', label: 'Other', color: MUTED }

interface SplitInput {
  values: string[]
  kinds: Kind[]
  /** Where a value that is none of the kinds is counted. */
  rest: Kind
}

/** Counts each value under its kind; anything unknown goes to `rest`. */
function countKinds({ values, kinds, rest }: SplitInput): Slice[] {
  const known = new Set(kinds.map(kind => kind.key))
  const counts = new Map<string, number>()
  for (const value of values) {
    const key = known.has(value) ? value : rest.key
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...kinds, rest].map(kind => ({ ...kind, count: counts.get(kind.key) ?? 0 }))
}

/** The entries by kind of work, in the filter's order; kinds with nothing are left out. */
export function categorySplit(entries: ActivityEntry[]): Slice[] {
  const values = entries.map(entry => entry.category)
  return countKinds({ values, kinds: CATEGORIES, rest: OTHER_CATEGORY }).filter(
    slice => slice.count > 0,
  )
}

/** The entries by how they ended. The four known endings are always listed. */
export function outcomeSplit(entries: ActivityEntry[]): Slice[] {
  const values = entries.map(entry => entry.outcome)
  return countKinds({ values, kinds: OUTCOMES, rest: OTHER_OUTCOME }).filter(
    slice => slice.key !== OTHER_OUTCOME.key || slice.count > 0,
  )
}

/** The slice with the most in it (the first one on a tie); null when all are empty. */
export function topSlice(slices: Slice[]): Slice | null {
  return slices.reduce<Slice | null>(
    (best, slice) => (slice.count > (best?.count ?? 0) ? slice : best),
    null,
  )
}

/** The day with the most on it (the earliest on a tie); null when every day is quiet. */
export function busiestDay(days: DayCount[]): DayCount | null {
  return days.reduce<DayCount | null>(
    (best, day) => (day.count > (best?.count ?? 0) ? day : best),
    null,
  )
}

/** The ISO day of the oldest loaded entry; null when nothing is loaded. */
export function oldestDay(entries: ActivityEntry[]): string | null {
  if (entries.length === 0) return null
  const oldest = entries.reduce(
    (min, entry) => (entry.createdAt < min ? entry.createdAt : min),
    entries[0].createdAt,
  )
  return oldest.slice(0, 10)
}

interface DailyInput {
  entries: ActivityEntry[]
  /** True when older activity exists that has not been loaded. */
  hasMore: boolean
  today: string
}

/**
 * The entries per day for the last days the loaded log covers in full (at most
 * CHART_DAYS), oldest first. Empty when that is too few days to draw a chart of.
 */
export function dailyCounts({ entries, hasMore, today }: DailyInput): DayCount[] {
  const days = coveredDays({ entries, hasMore, today, most: CHART_DAYS })
  if (days < MIN_CHART_DAYS) return []
  return countByDay(
    entries.map(entry => entry.createdAt),
    today,
    days,
  )
}

const DAY_NAME = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

/** An ISO day as "12 Dec", the way the daily chart names its days. */
export function dayName(day: string): string {
  return DAY_NAME.format(new Date(`${day}T00:00:00Z`))
}
