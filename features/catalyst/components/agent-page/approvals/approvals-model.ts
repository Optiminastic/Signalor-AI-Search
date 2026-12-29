import { stateMeta, type ActionResult, type StateTone } from '@/features/catalyst/agent-approvals'
import {
  ARTICLE_VIOLET,
  DRAFT_INK,
  EMAIL_BLUE,
  FOLLOW_UP_TEAL,
} from '@/features/catalyst/components/agent-page/approvals/draft-colors'
import type { Slice } from '@/features/catalyst/components/agent-page/charts/chart-model'
import { BLUE, GREEN, NEG, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { ActionState, AgentAction } from '@/lib/api/agent-mode-approvals'

/**
 * The numbers behind the Approvals summary: every draft on the tab split by what
 * it is and by where it stands. Counted from the lists the tab already shows.
 * Pure, so the counts are unit tested. Display only: no rule about what may be
 * approved or sent lives here.
 */

export type DraftType = 'email' | 'follow_up' | 'article' | 'social'

/** What a draft is, by the same reading of its kind as the row icons. */
export function draftType(kind: string): DraftType {
  if (kind.includes('article')) return 'article'
  if (kind.includes('social')) return 'social'
  return kind === 'send_follow_up' ? 'follow_up' : 'email'
}

/** In the order the tab lists drafts, each in its row icon's colour. */
const TYPES: { type: DraftType; label: string; color: string }[] = [
  { type: 'email', label: 'Outreach emails', color: EMAIL_BLUE },
  { type: 'follow_up', label: 'Follow-up emails', color: FOLLOW_UP_TEAL },
  { type: 'article', label: 'Articles', color: ARTICLE_VIOLET },
  { type: 'social', label: 'Social posts', color: DRAFT_INK },
]

/** Furthest from done first: what needs the owner, what is on its way, what happened. */
const TONES: { tone: StateTone; label: string; color: string }[] = [
  { tone: 'waiting', label: 'Waiting for you', color: YELLOW },
  { tone: 'unknown', label: 'To confirm', color: PURPLE },
  { tone: 'progress', label: 'Going out', color: BLUE },
  { tone: 'success', label: 'Sent', color: GREEN },
  { tone: 'danger', label: 'Failed', color: NEG },
  { tone: 'closed', label: 'Closed', color: 'var(--cat-ink-3)' },
]

export interface Counted {
  /** Drafts awaiting the owner, and approved drafts not sent yet. */
  pending: AgentAction[]
  /** Sent, failed, closed and outcome-unknown actions. */
  results: ActionResult[]
}

interface Item {
  kind: string
  state: ActionState
}

/** Every action on the tab once, even if a refresh lists it both as pending and as a result. */
function items({ pending, results }: Counted): Item[] {
  const listed = new Set(pending.map(action => action.id))
  return [...pending, ...results.filter(result => !listed.has(result.actionId))]
}

/** Every action by what it is; types with nothing are left out. */
export function typeSplit(counted: Counted): Slice[] {
  const all = items(counted)
  return TYPES.map(({ type, label, color }) => ({
    key: type,
    label,
    color,
    count: all.filter(item => draftType(item.kind) === type).length,
  })).filter(slice => slice.count > 0)
}

/** Every action by where it stands. Every state is listed, so a figure is never missing. */
export function stateSplit(counted: Counted): Slice[] {
  const all = items(counted)
  return TONES.map(({ tone, label, color }) => ({
    key: tone,
    label,
    color,
    count: all.filter(item => stateMeta(item.state, item.kind).tone === tone).length,
  }))
}
