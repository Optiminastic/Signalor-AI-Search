import {
  statusMeta,
  taskType,
  TYPE_LABEL,
  TYPE_ORDER,
  type StatusTone,
  type TaskType,
} from '@/features/catalyst/calendar/calendar-model'
import {
  countByDay,
  type DayCount,
  type Slice,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import { BLUE, GREEN, NEG, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { ActivityEntry } from '@/lib/api/agent-mode-activity'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

/**
 * The numbers behind the Workspace overview: this month's plan split by kind of work
 * and by where each task stands, and what the Agent did on each recent day.
 * Pure, so the counts and the chart geometry are unit tested.
 */

const MUTED = 'var(--cat-ink-3)'
const DAY_MS = 86_400_000

/** Data colours only: the brand red stays out of charts that are not about the brand itself. */
export const TYPE_COLOR: Record<TaskType, string> = {
  content: BLUE,
  outreach: PURPLE,
  social: YELLOW,
  fixes: GREEN,
  other: MUTED,
}

/** This month's tasks by kind of work, in the Calendar's order; kinds with no task are left out. */
export function typeSplit(tasks: CalendarTask[]): Slice[] {
  const counts = new Map<TaskType, number>()
  for (const task of tasks) {
    const type = taskType(task.channel)
    counts.set(type, (counts.get(type) ?? 0) + 1)
  }
  return TYPE_ORDER.filter(type => counts.has(type)).map(type => ({
    key: type,
    label: TYPE_LABEL[type],
    count: counts.get(type) ?? 0,
    color: TYPE_COLOR[type],
  }))
}

/** Furthest along first, so the progress bar reads left to right. */
const TONES: { tone: StatusTone; label: string; color: string }[] = [
  { tone: 'success', label: 'Done', color: GREEN },
  { tone: 'progress', label: 'In progress', color: BLUE },
  { tone: 'waiting', label: 'Waiting for you', color: YELLOW },
  { tone: 'neutral', label: 'Planned', color: 'var(--cat-border-strong, var(--cat-ink-3))' },
  { tone: 'danger', label: 'Failed', color: NEG },
  { tone: 'closed', label: 'Skipped', color: 'var(--cat-hover)' },
]

/** This month's tasks by where they stand. Every state is listed, so the legend never jumps. */
export function statusSplit(tasks: CalendarTask[]): Slice[] {
  const counts = new Map<StatusTone, number>()
  for (const task of tasks) {
    const { tone } = statusMeta(task.status)
    counts.set(tone, (counts.get(tone) ?? 0) + 1)
  }
  return TONES.map(({ tone, label, color }) => ({
    key: tone,
    label,
    color,
    count: counts.get(tone) ?? 0,
  }))
}

/** What the Agent did on each of the last `days` days up to `today`, oldest first. */
export function activityByDay(entries: ActivityEntry[], today: string, days: number): DayCount[] {
  return countByDay(
    entries.map(entry => entry.createdAt),
    today,
    days,
  )
}

interface Coverage {
  entries: ActivityEntry[]
  /** True when older activity exists that has not been loaded. */
  hasMore: boolean
  today: string
  /** The most days the chart shows. */
  most: number
}

/**
 * How many of the last days the loaded activity covers in full. The log loads its
 * newest entries first, so on a busy brand the oldest loaded day may be cut short:
 * that day and the ones before it are left off the chart rather than undercounted.
 */
export function coveredDays({ entries, hasMore, today, most }: Coverage): number {
  if (!hasMore || entries.length === 0) return most
  const oldest = entries.reduce(
    (min, entry) => (entry.createdAt < min ? entry.createdAt : min),
    entries[0].createdAt,
  )
  const gap = Math.floor(
    (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${oldest.slice(0, 10)}T00:00:00Z`)) / DAY_MS,
  )
  return Math.max(1, Math.min(most, gap))
}
