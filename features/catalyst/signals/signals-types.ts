/**
 * Signals - Outcomes: an action Signalor or the brand took, and what it caused.
 * Matches the Signals epic (ranking-be/.planning/epics/signals.md) so the sample
 * data can be swapped for the action-ledger API later without touching screens.
 */

export type ActionKind =
  | 'satellite_article'
  | 'guest_post'
  | 'schema_fix'
  | 'technical_fix'
  | 'content'
  | 'outreach'
  | 'social_post'
  | 'listing'
  | 'plan_deliverable'

/** Who carried the action out. */
export type Actor = 'signalor' | 'client'

/**
 * How sure we are the action caused its result.
 * direct: a tagged click or journey links them; likely: the signal moved after the
 * expected lag with nothing else on the page; mixed: other actions overlap;
 * waiting: too early for the first window; unknown: the signal isn't measured.
 */
export type ResultLabel = 'direct' | 'likely' | 'mixed' | 'flat' | 'waiting' | 'unknown'

export type StageKey = 'live' | 'crawled' | 'indexed' | 'cited'

export interface StageEvent {
  key: StageKey
  /** ISO date it happened; null while it hasn't. */
  at: string | null
  /** e.g. "GPTBot" or "ChatGPT, 2 prompts". */
  detail?: string
}

/** Traffic the action sent. Each value is null when it isn't measured (never 0 for unknown). */
export interface Traffic {
  clicks: number | null
  visits: number | null
  carts: number | null
  orders: number | null
  /** Reported by the brand's site, in GBP. */
  revenue: number | null
}

export const OUTCOME_WINDOWS = [7, 14, 30, 90] as const
export type OutcomeWindow = (typeof OUTCOME_WINDOWS)[number]

/** One signal before the action and at each window after it. */
export interface WindowRow {
  signal: string
  baseline: number | null
  after: Record<OutcomeWindow, number | null>
}

/** Visits to the site from AI answers that recommended the brand. */
export interface AiVisits {
  total: number
  byEngine: { engine: string; visits: number }[]
}

/** An AI answer that cited the page this action produced. */
export interface ActionCitation {
  prompt: string
  /** Display name, e.g. "ChatGPT". */
  engine: string
  /** ISO date of the answer. */
  at: string
}

export interface SignalAction {
  id: string
  kind: ActionKind
  title: string
  /** The brand page the action is about. */
  targetUrl: string
  /** Where a backlink was placed (backlinks only). */
  placedOn?: string
  actor: Actor
  /** ISO date the action was taken. */
  at: string
  stages: StageEvent[]
  traffic: Traffic
  result: ResultLabel
  /** Why the result has its label, in one or two sentences. */
  why: string
  windows: WindowRow[]
  /** Tracked prompts whose AI answers cited this action's page (empty when none or not page-specific). */
  citations: ActionCitation[]
}

export const KIND_LABEL: Record<ActionKind, string> = {
  satellite_article: 'Satellite article',
  guest_post: 'Guest post',
  schema_fix: 'Schema fix',
  technical_fix: 'Technical fix',
  content: 'Content',
  outreach: 'Outreach',
  social_post: 'Social post',
  listing: 'Listing',
  plan_deliverable: 'Plan deliverable',
}

export const RESULT_LABEL: Record<ResultLabel, string> = {
  direct: 'Direct',
  likely: 'Likely',
  mixed: 'Mixed',
  flat: 'No change',
  waiting: 'Waiting',
  unknown: 'Unknown',
}

export const RESULT_HELP: Record<ResultLabel, string> = {
  direct: 'A tagged click or visit links this action to the result.',
  likely: 'The signal moved after the expected lag, and nothing else changed on this page.',
  mixed: 'Other actions touched this page in the same window, so credit is shared.',
  flat: 'Measured, and no signal moved after it went live.',
  waiting: 'Too early: the first outcome window has not passed yet.',
  unknown: 'This signal is not measured for this brand yet.',
}

export const STAGE_LABEL: Record<StageKey, string> = {
  live: 'Live',
  crawled: 'Crawled',
  indexed: 'Indexed',
  cited: 'Cited',
}

export const ACTOR_LABEL: Record<Actor, string> = {
  signalor: 'Signalor',
  client: 'Client',
}

/** Kinds that put a link to the brand on another site. */
export const BACKLINK_KINDS: readonly ActionKind[] = ['satellite_article', 'guest_post', 'outreach']
