import type { AgentAction, PlanTaskAction } from '@/lib/api/agent-mode-approvals'

/**
 * The cards under a chat reply that started outreach drafts: one per site, with
 * its live state. Pure: built from the plan's tasks and the drafts waiting.
 */

export type CardState = 'drafting' | 'drafted' | 'needs_contact' | 'sent' | 'closed'

export interface OutreachCard {
  taskId: number
  site: string
  subtitle: string
  state: CardState
  targetUrl: string
  /** The draft to review, once it exists. */
  actionId: string | null
  /** The site's person on LinkedIn, when no email was found but a contact finder knew them. */
  linkedin: { url: string; who: string } | null
}

const DRAFTED = new Set(['awaiting_approval', 'approved', 'dispatching'])
const CLOSED_TASKS = new Set(['failed', 'skipped'])
const CLOSED_ACTIONS = new Set(['failed', 'rejected', 'revoked', 'expired'])

function stateOf(task: PlanTaskAction): CardState {
  const action = task.action?.state ?? ''
  if (task.taskStatus === 'done' || action === 'succeeded') return 'sent'
  if (task.needsContact) return 'needs_contact'
  if (DRAFTED.has(action)) return 'drafted'
  if (CLOSED_TASKS.has(task.taskStatus) || CLOSED_ACTIONS.has(action)) return 'closed'
  return 'drafting'
}

/** The site as people know it: its domain, without "www.". */
export function siteName(domain: string): string {
  return domain
    .trim()
    .toLowerCase()
    .replace(/^www\./, '')
}

function pagePath(url: string): string {
  try {
    const { hostname, pathname } = new URL(url)
    return pathname && pathname !== '/' ? `${hostname}${pathname}` : hostname
  } catch {
    return url
  }
}

function linkedinOf(task: PlanTaskAction): OutreachCard['linkedin'] {
  const lead = task.needsContact
  if (!lead?.linkedin_url) return null
  const who = [lead.contact_name, lead.contact_title].filter(Boolean).join(', ')
  return { url: lead.linkedin_url, who }
}

function subtitleOf(task: PlanTaskAction, subjects: Map<string, string>): string {
  const subject = task.action ? subjects.get(task.action.id) : undefined
  return subject ?? pagePath(task.targetUrl || task.target)
}

export function outreachCards(
  taskIds: number[],
  tasks: PlanTaskAction[],
  pending: AgentAction[],
): OutreachCard[] {
  const byId = new Map(tasks.map(t => [t.taskId, t]))
  const subjects = new Map(
    pending.flatMap(a => (a.content?.type === 'email' ? [[a.id, a.content.subject] as const] : [])),
  )
  return taskIds.flatMap(id => {
    const task = byId.get(id)
    if (!task) return []
    return [
      {
        taskId: id,
        site: siteName(task.target),
        subtitle: subtitleOf(task, subjects),
        state: stateOf(task),
        targetUrl: task.targetUrl,
        actionId: task.action?.id ?? null,
        linkedin: linkedinOf(task),
      },
    ]
  })
}

/** "Writing 18 personalized outreach emails…" while any is drafting, then what was written. */
export function progressLine(cards: OutreachCard[]): { text: string; working: boolean } {
  const drafting = cards.filter(c => c.state === 'drafting').length
  const count = cards.length
  const plural = count === 1 ? 'email' : 'emails'
  if (drafting > 0)
    return { text: `Writing ${String(count)} personalized outreach ${plural}…`, working: true }
  return { text: `Wrote ${String(count)} personalized outreach ${plural}`, working: false }
}

export function anyDrafting(cards: OutreachCard[]): boolean {
  return cards.some(c => c.state === 'drafting')
}
