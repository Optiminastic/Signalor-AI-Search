import { BLUE, BRAND, GREEN, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

/**
 * The Calendar page's pure view model: the month plan laid out as Monday-first
 * weeks, each day holding its tasks. No React, no fetching, so it is unit tested.
 * Dates are handled as UTC calendar days so a timezone never moves a task.
 */

export const ALL_CHANNELS = 'all'
const MINUTE_MS = 60 * 1000
export const DAY_MS = 24 * 60 * MINUTE_MS
const DAYS_PER_WEEK = 7
const MONDAY_INDEX = 1

export interface ChannelMeta {
  label: string
  color: string
}

/** Every channel the agent plans on; unknown channels fall back to `OTHER_CHANNEL`. */
export const CHANNEL_META: Record<string, ChannelMeta> = {
  owned_content: { label: 'Article', color: BRAND },
  satellite_content: { label: 'Satellite article', color: PURPLE },
  outreach_email: { label: 'Outreach', color: BLUE },
  guest_outreach: { label: 'Guest post', color: YELLOW },
  owned_social: { label: 'Social post', color: GREEN },
  owner_todo: { label: 'Website fix', color: 'var(--cat-ink)' },
  content_article: { label: 'Your article', color: BLUE },
}

const OTHER_CHANNEL: ChannelMeta = { label: 'Other', color: 'var(--cat-ink-3)' }

/** The kind of work a task is, however it is delivered: the Calendar's filter and label. */
export type TaskType = 'content' | 'outreach' | 'social' | 'fixes' | 'other'

export const TYPE_LABEL: Record<TaskType, string> = {
  content: 'Content',
  outreach: 'Outreach',
  social: 'Social media',
  fixes: 'Website fixes',
  other: 'Other',
}

const CHANNEL_TYPE: Record<string, TaskType> = {
  owned_content: 'content',
  satellite_content: 'content',
  outreach_email: 'outreach',
  guest_outreach: 'outreach',
  owned_social: 'social',
  owner_todo: 'fixes',
  content_article: 'content',
}

export function taskType(channel: string): TaskType {
  return CHANNEL_TYPE[channel] ?? 'other'
}

/** "Outreach · Guest post": the type, then how it is delivered. */
export function typeLine(channel: string): string {
  const type = TYPE_LABEL[taskType(channel)]
  const how = channelMeta(channel).label
  // "Outreach · Outreach" says nothing twice; show the type alone when they match.
  return type.toLowerCase() === how.toLowerCase() ? type : `${type} · ${how}`
}

/** Only the owner can do these; the agent checks again and closes them when fixed. */
export function isOwnerTask(channel: string): boolean {
  return channel === 'owner_todo'
}

export function channelMeta(channel: string): ChannelMeta {
  return CHANNEL_META[channel] ?? OTHER_CHANNEL
}

export type StatusTone = 'neutral' | 'waiting' | 'progress' | 'success' | 'danger' | 'closed'

const STATUS_META: Record<string, { label: string; tone: StatusTone }> = {
  planned: { label: 'Planned', tone: 'neutral' },
  ready: { label: 'Drafting', tone: 'progress' },
  awaiting_approval: { label: 'Needs your approval', tone: 'waiting' },
  executing: { label: 'Sending', tone: 'progress' },
  done: { label: 'Done', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
  skipped: { label: 'Skipped', tone: 'closed' },
  article_planned: { label: 'Planned', tone: 'neutral' },
  article_writing: { label: 'Writing', tone: 'progress' },
  article_written: { label: 'Written, not sent', tone: 'waiting' },
  article_scheduled: { label: 'Scheduled on your site', tone: 'progress' },
  article_published: { label: 'Published', tone: 'success' },
}

export function statusMeta(status: string): { label: string; tone: StatusTone } {
  return STATUS_META[status] ?? { label: status, tone: 'neutral' }
}

/** Only not-yet-started tasks can be skipped or restored (the backend enforces the same rule). */
export function skipChoice(status: string): 'skipped' | 'planned' | null {
  if (status === 'planned') return 'skipped'
  if (status === 'skipped') return 'planned'
  return null
}

export interface CalendarDay {
  /** ISO date, YYYY-MM-DD. */
  iso: string
  /** Routines the agent runs by itself on this day (e.g. the weekly content review). */
  routines: string[]
  dayOfMonth: number
  inPlan: boolean
  /** Inside the range on screen (the month or week shown); outside days are only padding. */
  inView: boolean
  isToday: boolean
  isPast: boolean
  tasks: CalendarTask[]
}

export type CalendarWeek = CalendarDay[]

export function toUtc(iso: string): number {
  const [year, month, day] = iso.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

export function toIso(time: number): string {
  return new Date(time).toISOString().slice(0, 10)
}

/** The Monday on or before `iso`. */
export function mondayOf(time: number): number {
  const weekday = new Date(time).getUTCDay()
  const back = (weekday - MONDAY_INDEX + DAYS_PER_WEEK) % DAYS_PER_WEEK
  return time - back * DAY_MS
}

function byDay(tasks: CalendarTask[]): Map<string, CalendarTask[]> {
  const days = new Map<string, CalendarTask[]>()
  for (const task of tasks) {
    days.set(task.scheduledFor, [...(days.get(task.scheduledFor) ?? []), task])
  }
  return days
}

export interface WeeksInput {
  startsOn: string
  endsOn: string
  tasks: CalendarTask[]
  /** Today's ISO date, passed in so the model stays pure. */
  today: string
  /** The agent's own recurring routines that are switched on, with their weekday (Monday = 0). */
  routines?: { title: string; weekday: number }[]
  /** The range on screen; defaults to the whole plan. */
  from?: string
  to?: string
}

interface DayInput {
  time: number
  offset: number
  start: number
  end: number
  todayTime: number
  view: [number, number]
  tasksByDay: Map<string, CalendarTask[]>
  routines: { title: string; weekday: number }[]
}

function dayOf(d: DayInput): CalendarDay {
  const iso = toIso(d.time)
  const inPlan = d.time >= d.start && d.time <= d.end
  return {
    iso,
    dayOfMonth: new Date(d.time).getUTCDate(),
    inPlan,
    inView: d.time >= d.view[0] && d.time <= d.view[1],
    isToday: d.time === d.todayTime,
    isPast: d.time < d.todayTime,
    tasks: d.tasksByDay.get(iso) ?? [],
    // Recurring work shows on its weekday, from today on, while the plan runs.
    routines:
      inPlan && d.time >= d.todayTime
        ? d.routines.filter(r => r.weekday === d.offset).map(r => r.title)
        : [],
  }
}

/** The plan as whole Monday-to-Sunday weeks; days outside the plan are marked `inPlan: false`. */
export function calendarWeeks(input: WeeksInput): CalendarWeek[] {
  const { startsOn, endsOn, tasks, today, routines = [] } = input
  const start = toUtc(startsOn)
  const end = toUtc(endsOn)
  const view: [number, number] = [toUtc(input.from ?? startsOn), toUtc(input.to ?? endsOn)]
  const base = { start, end, todayTime: toUtc(today), view, tasksByDay: byDay(tasks), routines }
  const weeks: CalendarWeek[] = []
  for (let monday = mondayOf(view[0]); monday <= view[1]; monday += DAYS_PER_WEEK * DAY_MS) {
    weeks.push(
      Array.from({ length: DAYS_PER_WEEK }, (_, offset) =>
        dayOf({ ...base, time: monday + offset * DAY_MS, offset }),
      ),
    )
  }
  return weeks
}

export function filterByType(tasks: CalendarTask[], type: string): CalendarTask[] {
  return type === ALL_CHANNELS ? tasks : tasks.filter(t => taskType(t.channel) === type)
}

export interface TypeOption {
  value: string
  label: string
  count: number
}

export const TYPE_ORDER: TaskType[] = ['content', 'outreach', 'social', 'fixes', 'other']

/** "All" plus one option per task type present in the plan, in a fixed order. */
export function typeOptions(tasks: CalendarTask[]): TypeOption[] {
  const counts = new Map<TaskType, number>()
  for (const task of tasks) {
    const type = taskType(task.channel)
    counts.set(type, (counts.get(type) ?? 0) + 1)
  }
  return [
    { value: ALL_CHANNELS, label: 'All', count: tasks.length },
    ...TYPE_ORDER.filter(t => counts.has(t)).map(t => ({
      value: t,
      label: TYPE_LABEL[t],
      count: counts.get(t) ?? 0,
    })),
  ]
}

/** "9 Dec - 5 Jan" style range for the page header. */
export function planRangeLabel(startsOn: string, endsOn: string): string {
  const format = (iso: string): string =>
    new Date(toUtc(iso)).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    })
  return `${format(startsOn)} - ${format(endsOn)}`
}

/** "Monday 9 December" for the selected-day panel. */
export function dayLabel(iso: string): string {
  return new Date(toUtc(iso)).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
}

/** Today's ISO date in the viewer's own calendar. */
export function localToday(now: Date = new Date()): string {
  const offset = now.getTimezoneOffset() * MINUTE_MS
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}
