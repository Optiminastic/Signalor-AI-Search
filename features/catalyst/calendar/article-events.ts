import { toIso, toUtc } from '@/features/catalyst/calendar/calendar-model'
import type { CalendarTask, PlanCalendar } from '@/lib/api/agent-mode-calendar'
import type { ArticleCalendarItem } from '@/lib/api/content-calendar'

/** The Calendar channel for the brand's own Content articles. */
export const ARTICLE_CHANNEL = 'content_article'

const PLANNED_STATUS: Record<string, string> = {
  queued: 'article_planned',
  generating: 'article_writing',
  ready: 'article_written',
  published: 'article_published',
  failed: 'failed',
}

/** Negative ids so articles never collide with the agent's tasks. */
export function articleTaskId(item: ArticleCalendarItem): number {
  return item.publication_id !== null ? -(item.publication_id * 2) : -(item.draft_id * 2 + 1)
}

/** The day in the viewer's own time zone: a 23:30 UTC send is tomorrow in India. */
export function localDay(item: ArticleCalendarItem): string {
  if (!item.at) return item.day
  const d = new Date(item.at)
  const pad = (n: number): string => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function statusOf(item: ArticleCalendarItem): string {
  if (item.kind === 'scheduled') return 'article_scheduled'
  if (item.kind === 'published') return 'article_published'
  return PLANNED_STATUS[item.status] ?? 'article_planned'
}

export function articleTask(item: ArticleCalendarItem): CalendarTask {
  return {
    id: articleTaskId(item),
    title: item.title,
    status: statusOf(item),
    channel: ARTICLE_CHANNEL,
    tactic: '',
    target: '',
    targetUrl: item.url,
    rationale: '',
    scheduledFor: localDay(item),
    week: 1,
    working: item.kind === 'planned' && item.status === 'generating',
  }
}

function monthBounds(today: string): { first: string; last: string } {
  const [y, m] = today.split('-').map(Number)
  return { first: toIso(Date.UTC(y, m - 1, 1)), last: toIso(Date.UTC(y, m, 0)) }
}

/**
 * The agent's plan with the brand's articles added, its range widened so every
 * article (and the current month) can be reached. No plan: articles alone.
 */
export function withArticles(
  plan: PlanCalendar | null,
  items: ArticleCalendarItem[],
  today: string,
): PlanCalendar | null {
  if (!plan && !items.length) return null
  const tasks = items.map(articleTask)
  const month = monthBounds(today)
  const days = [...tasks.map(t => t.scheduledFor), month.first, month.last]
  if (plan) days.push(plan.startsOn, plan.endsOn)
  const sorted = days.sort((a, b) => toUtc(a) - toUtc(b))
  return {
    startsOn: sorted[0],
    endsOn: sorted[sorted.length - 1],
    tasks: [...(plan?.tasks ?? []), ...tasks],
  }
}

/** Spread articles one every `everyDays` days from `firstDay`, at `time` in the viewer's time zone. */
export function spreadTimes(
  count: number,
  start: { firstDay: string; time: string },
  everyDays: number,
): string[] {
  const [y, m, d] = start.firstDay.split('-').map(Number)
  const [hh, mm] = start.time.split(':').map(Number)
  return Array.from({ length: count }, (_, i) =>
    new Date(y, m - 1, d + i * Math.max(1, everyDays), hh, mm).toISOString(),
  )
}
