import type { Slice } from '@/features/catalyst/components/agent-page/charts/chart-model'
import { BLUE, GREEN, NEG, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { GuestSite, GuestStage } from '@/lib/api/agent-mode-guest-posts'

/**
 * The numbers behind the Guest posts summary: this month's sites by where they
 * stand, by how they were found, and against the monthly limit.
 * Pure, so every count is unit tested.
 */

const MUTED = 'var(--cat-ink-3)'
const EMPTY = 'var(--cat-hover)'
const PERCENT = 100

export type PipelineStep =
  | 'replied'
  | 'pitched'
  | 'needs_you'
  | 'to_pitch'
  | 'closed'
  | 'failed'
  | 'skipped'

const STEP_OF: Record<GuestStage, PipelineStep> = {
  to_pitch: 'to_pitch',
  pitching: 'to_pitch',
  pitch_waiting: 'needs_you',
  needs_contact: 'needs_you',
  pitched: 'pitched',
  replied: 'replied',
  declined: 'closed',
  no_reply: 'closed',
  failed: 'failed',
  skipped: 'skipped',
}

/** Furthest along first, so the tick meter reads left to right. */
const STEPS: { step: PipelineStep; label: string; color: string }[] = [
  { step: 'replied', label: 'Editor replied', color: GREEN },
  { step: 'pitched', label: 'Pitched, waiting for a reply', color: PURPLE },
  { step: 'needs_you', label: 'Waiting for you', color: YELLOW },
  { step: 'to_pitch', label: 'To pitch', color: BLUE },
  { step: 'closed', label: 'Declined or no reply', color: MUTED },
  { step: 'failed', label: 'Could not pitch', color: NEG },
  { step: 'skipped', label: 'Skipped', color: 'var(--cat-border-strong, var(--cat-ink-3))' },
]

/** This month's sites by where they stand; steps with no site are left out. */
export function pipelineSplit(sites: GuestSite[]): Slice[] {
  const counts = new Map<PipelineStep, number>()
  for (const site of sites) {
    const step = STEP_OF[site.stage]
    counts.set(step, (counts.get(step) ?? 0) + 1)
  }
  return STEPS.filter(({ step }) => counts.has(step)).map(({ step, label, color }) => ({
    key: step,
    label,
    color,
    count: counts.get(step) ?? 0,
  }))
}

const SOURCES: { source: GuestSite['source']; label: string; color: string }[] = [
  { source: 'cited', label: 'Cited by AI answers', color: GREEN },
  { source: 'competitor', label: 'Covers your competitors', color: PURPLE },
  { source: 'search', label: 'Found by web search', color: BLUE },
]

/** This month's sites by how the agent found them; sources with no site are left out. */
export function sourceSplit(sites: GuestSite[]): Slice[] {
  return SOURCES.map(({ source, label, color }) => ({
    key: source,
    label,
    color,
    count: sites.filter(site => site.source === source).length,
  })).filter(slice => slice.count > 0)
}

/** The monthly limit as two slices: sites already in the plan, and the room left. */
export function capSplit(sites: GuestSite[], cap: number): Slice[] {
  const used = Math.min(sites.length, Math.max(cap, 0))
  return [
    { key: 'used', label: 'In this month\u2019s plan', count: used, color: BLUE },
    { key: 'left', label: 'Room left', count: Math.max(cap - used, 0), color: EMPTY },
  ]
}

export interface PitchStats {
  /** Sites with a pitch email sent. */
  sent: number
  /** Follow-up emails sent across those pitches. */
  followUps: number
  /** Pitches an editor answered, whether yes or no. */
  replies: number
  /** Replies as a whole percent of pitches sent; 0 when none were sent. */
  replyRate: number
}

const ANSWERED: GuestStage[] = ['replied', 'declined']

export function pitchStats(sites: GuestSite[]): PitchStats {
  const pitched = sites.filter(site => site.pitch !== null)
  const replies = pitched.filter(site => ANSWERED.includes(site.stage)).length
  return {
    sent: pitched.length,
    followUps: pitched.reduce((sum, site) => sum + (site.pitch?.followupsSent ?? 0), 0),
    replies,
    replyRate: pitched.length > 0 ? Math.round((replies / pitched.length) * PERCENT) : 0,
  }
}
