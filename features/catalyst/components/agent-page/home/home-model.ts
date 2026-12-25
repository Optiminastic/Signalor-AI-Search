import type { BoardTab } from '@/features/catalyst/components/agent-page/BoardTabs'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

/**
 * What the Agent mode home shows: what needs the owner now, and what is coming up.
 * Pure, so the counts and ordering are unit tested.
 */

export type NeedKey = 'drafts' | 'contacts' | 'fixes' | 'connect'

export interface NeedItem {
  key: NeedKey
  count: number
  title: string
  detail: string
  /** The verb on the card. */
  cta: string
  /** Where it opens: a board tab, the Calendar, or the composer's tools menu. */
  target: { tab: BoardTab } | { calendar: true } | { tools: true }
}

interface NeedsInput {
  draftsToReview: number
  sitesMissingContact: number
  websiteFixes: number
  toolsConnected: number
}

function plural(n: number, one: string, many: string): string {
  return n === 1 ? one : many
}

/** The owner's to-dos, most important first; nothing with a zero count is shown. */
export function needsYou(input: NeedsInput): NeedItem[] {
  const items: NeedItem[] = [
    {
      key: 'drafts',
      count: input.draftsToReview,
      title: plural(input.draftsToReview, 'Draft to review', 'Drafts to review'),
      detail: 'Emails, articles and posts to approve.',
      cta: 'Review',
      target: { tab: 'approvals' },
    },
    {
      key: 'contacts',
      count: input.sitesMissingContact,
      title: plural(input.sitesMissingContact, 'Site needs a contact', 'Sites need a contact'),
      detail: 'No public email found.',
      cta: 'Add contact',
      target: { tab: 'approvals' },
    },
    {
      key: 'fixes',
      count: input.websiteFixes,
      title: plural(input.websiteFixes, 'Website fix', 'Website fixes'),
      detail: 'Site problems only you can fix.',
      cta: 'Open calendar',
      target: { calendar: true },
    },
  ]
  const shown = items.filter(i => i.count > 0)
  if (input.toolsConnected === 0) {
    shown.push({
      key: 'connect',
      count: 0,
      title: 'Connect your tools',
      detail: 'Gmail to send, Search Console for keywords.',
      cta: 'Connect',
      target: { tools: true },
    })
  }
  return shown
}

export const OPEN_FIX = 'owner_todo'

/** Open website fixes in the plan (the owner's own to-dos). */
export function openFixes(tasks: CalendarTask[]): number {
  return tasks.filter(t => t.channel === OPEN_FIX && t.status === 'planned').length
}

const UPCOMING_STATUSES = new Set(['planned', 'ready', 'executing', 'awaiting_approval'])

/** What the agent works on next: anything it is on right now, then the next dated tasks from today. */
export function upcoming(tasks: CalendarTask[], today: string, limit: number): CalendarTask[] {
  const open = tasks.filter(t => UPCOMING_STATUSES.has(t.status))
  const working = open.filter(t => t.working)
  const next = open
    .filter(t => !t.working && t.scheduledFor >= today)
    .sort((a, b) => a.scheduledFor.localeCompare(b.scheduledFor) || a.id - b.id)
  return [...working, ...next].slice(0, limit)
}

/** "Today", "Tomorrow" or "Mon 15 Dec", from ISO dates (no timezone shift). */
export function dayWord(iso: string, today: string): string {
  const day = Date.parse(`${iso}T00:00:00Z`)
  const now = Date.parse(`${today}T00:00:00Z`)
  const diff = Math.round((day - now) / 86_400_000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  return new Date(day).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}

/**
 * "Article on site.com: How do AI search tools rank" -> lead "Article on site.com",
 * subject "How do AI search tools rank". Titles with no lead keep the whole text as the subject.
 */
export function splitTitle(title: string): { lead: string; subject: string } {
  const at = title.indexOf(': ')
  if (at <= 0) return { lead: '', subject: title }
  // "Publish an answer-first page on: X" reads as "Publish an answer-first page" over X.
  const lead = title.slice(0, at).replace(/\s+(on|for|about)$/i, '')
  return { lead, subject: title.slice(at + 2) }
}

export interface DayGroup {
  day: string
  label: string
  tasks: CalendarTask[]
}

/** Upcoming tasks under day headings; tasks the agent is on now go under "Now". */
export function groupByDay(tasks: CalendarTask[], today: string): DayGroup[] {
  const groups: DayGroup[] = []
  for (const task of tasks) {
    const day = task.working ? 'now' : task.scheduledFor
    const last = groups.at(-1)
    if (last?.day === day) {
      last.tasks.push(task)
      continue
    }
    groups.push({ day, label: day === 'now' ? 'Now' : dayWord(day, today), tasks: [task] })
  }
  return groups
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** "Just now", "12m ago", "3h ago", "Yesterday", "4d ago", then a date. */
export function timeAgo(iso: string, now: number): string {
  const at = Date.parse(iso)
  if (Number.isNaN(at)) return ''
  const diff = Math.max(0, now - at)
  if (diff < MINUTE) return 'Just now'
  if (diff < HOUR) return `${String(Math.floor(diff / MINUTE))}m ago`
  if (diff < DAY) return `${String(Math.floor(diff / HOUR))}h ago`
  if (diff < 2 * DAY) return 'Yesterday'
  if (diff < 7 * DAY) return `${String(Math.floor(diff / DAY))}d ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/**
 * The second line under an upcoming task: its lead, else how it goes out (the channel),
 * unless that only repeats the type chip next to it ("Outreach" twice, "Website fix(es)").
 */
export function taskSubline(lead: string, channelLabel: string, typeLabel: string): string {
  if (lead) return lead
  const repeats = typeLabel.toLowerCase().startsWith(channelLabel.toLowerCase())
  return repeats ? '' : channelLabel
}

/** How the Agent's actions went, for the home chart's three figures. */
export interface OutcomeCounts {
  all: number
  succeeded: number
  /** Failed, or stopped by a safety rule: worth a look. */
  troubled: number
}

const TROUBLED = new Set(['failed', 'blocked'])

/** Counts the actions on or after `since` (an ISO day) by how they went. */
export function outcomeCounts(
  entries: { createdAt: string; outcome: string }[],
  since: string,
): OutcomeCounts {
  const recent = entries.filter(entry => entry.createdAt.slice(0, 10) >= since)
  return {
    all: recent.length,
    succeeded: recent.filter(entry => entry.outcome === 'succeeded').length,
    troubled: recent.filter(entry => TROUBLED.has(entry.outcome)).length,
  }
}
