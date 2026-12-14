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
  /** Where it opens: a board tab, or the Calendar. */
  target: { tab: BoardTab } | { calendar: true }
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
      detail: 'Emails, articles and posts waiting for your approval.',
      target: { tab: 'approvals' },
    },
    {
      key: 'contacts',
      count: input.sitesMissingContact,
      title: plural(input.sitesMissingContact, 'Site needs a contact', 'Sites need a contact'),
      detail: 'No public email was found. Add one or skip.',
      target: { tab: 'approvals' },
    },
    {
      key: 'fixes',
      count: input.websiteFixes,
      title: plural(input.websiteFixes, 'Website fix', 'Website fixes'),
      detail: 'Problems on your site only you can fix.',
      target: { calendar: true },
    },
  ]
  const shown = items.filter(i => i.count > 0)
  if (input.toolsConnected === 0) {
    shown.push({
      key: 'connect',
      count: 0,
      title: 'Connect your tools',
      detail: 'Gmail sends approved emails; Search Console unlocks keyword data.',
      target: { tab: 'approvals' },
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
