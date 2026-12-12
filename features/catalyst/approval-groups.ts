import type { ActionResult, NeedsContactItem } from '@/features/catalyst/agent-approvals'
import type { AgentAction } from '@/lib/api/agent-mode-approvals'

/**
 * How the Approvals tab is organised: what needs the owner, by type; what they
 * already approved; and what happened to the rest. Pure, so it is unit tested.
 */

interface KindGroup {
  key: string
  label: string
}

/** The order drafts are listed in, and each type's heading. */
const KIND_GROUPS: KindGroup[] = [
  { key: 'send_outreach_email', label: 'Outreach emails' },
  { key: 'send_follow_up', label: 'Follow-up emails' },
  { key: 'publish_article', label: 'Articles' },
  { key: 'publish_social_post', label: 'Social posts' },
]
const OTHER: KindGroup = { key: 'other', label: 'Other drafts' }

function groupOf(kind: string): KindGroup {
  const exact = KIND_GROUPS.find(g => g.key === kind)
  if (exact) return exact
  // Article kinds vary by destination (own site, satellite site).
  return kind.includes('article') ? KIND_GROUPS[2] : OTHER
}

export interface DraftGroup {
  key: string
  label: string
  actions: AgentAction[]
}

export interface PendingSplit {
  /** Drafts the owner still has to decide on, grouped by type. */
  toApprove: DraftGroup[]
  /** Drafts already approved: nothing to do, they go out on their day. */
  goingOut: AgentAction[]
}

export function splitPending(pending: AgentAction[]): PendingSplit {
  const waiting = pending.filter(a => a.state === 'awaiting_approval')
  const groups = [...KIND_GROUPS, OTHER]
    .map(g => ({ ...g, actions: waiting.filter(a => groupOf(a.kind).key === g.key) }))
    .filter(g => g.actions.length > 0)
  return { toApprove: groups, goingOut: pending.filter(a => a.state !== 'awaiting_approval') }
}

export interface SettledSplit {
  sent: ActionResult[]
  notSent: ActionResult[]
}

/** Finished actions: the ones that went out, and the ones that did not. */
export function splitSettled(settled: ActionResult[]): SettledSplit {
  return {
    sent: settled.filter(r => r.state === 'succeeded'),
    notSent: settled.filter(r => r.state !== 'succeeded'),
  }
}

export interface SummaryItem {
  /** The id of the section this count jumps to. */
  section: string
  count: number
  label: string
  /** True when the owner has to act on these. */
  needsYou: boolean
}

export const SECTION_IDS = {
  input: 'approvals-input',
  check: 'approvals-check',
  approve: 'approvals-approve',
  goingOut: 'approvals-going-out',
} as const

interface SummaryInput {
  pending: AgentAction[]
  attention: ActionResult[]
  needsContact: NeedsContactItem[]
}

/** The counts at the top of the tab, most urgent first; zero counts are left out. */
export function approvalSummary({ pending, attention, needsContact }: SummaryInput): SummaryItem[] {
  const { toApprove, goingOut } = splitPending(pending)
  const drafts = toApprove.reduce((sum, g) => sum + g.actions.length, 0)
  const items: SummaryItem[] = [
    {
      section: SECTION_IDS.approve,
      count: drafts,
      label: plural(drafts, 'draft', 'to review'),
      needsYou: true,
    },
    {
      section: SECTION_IDS.input,
      count: needsContact.length,
      label: plural(needsContact.length, 'site', 'missing a contact'),
      needsYou: true,
    },
    {
      section: SECTION_IDS.check,
      count: attention.length,
      label: plural(attention.length, 'send', 'to confirm'),
      needsYou: true,
    },
    {
      section: SECTION_IDS.goingOut,
      count: goingOut.length,
      label: `${String(goingOut.length)} approved, going out`,
      needsYou: false,
    },
  ]
  return items.filter(i => i.count > 0)
}

function plural(count: number, noun: string, rest: string): string {
  return `${String(count)} ${noun}${count === 1 ? '' : 's'} ${rest}`
}

/** The word on a row's button: what opening it lets the owner do. */
export function rowAction(state: string): string {
  if (state === 'awaiting_approval') return 'Review'
  if (state === 'needs_reconciliation') return 'Confirm'
  return 'View'
}
