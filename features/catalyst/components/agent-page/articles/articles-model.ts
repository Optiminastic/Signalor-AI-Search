import {
  countByDay,
  type DayCount,
  type Slice,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import { BLUE, GREEN, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { SatelliteTopic } from '@/features/catalyst/satellite-topics'
import type { AgentAction } from '@/lib/api/agent-mode-approvals'
import type { SatelliteArticle } from '@/lib/api/agent-mode-satellite'

/**
 * The numbers behind the Articles summary: where each of the month's topics stands,
 * how many articles went live on each recent day, and how Google treats the live ones.
 * Counted from what the tab already loads. Pure, so the counts are unit tested.
 */

const MUTED = 'var(--cat-ink-3)'

export type TopicStage = 'published' | 'review' | 'approved' | 'writing' | 'planned' | 'skipped'

/** Furthest along first, so the chart reads from done to not started. */
const STAGES: { stage: TopicStage; label: string; color: string }[] = [
  { stage: 'published', label: 'Published', color: GREEN },
  { stage: 'review', label: 'Waiting for you', color: YELLOW },
  { stage: 'approved', label: 'Approved, going out', color: PURPLE },
  { stage: 'writing', label: 'In progress', color: BLUE },
  { stage: 'planned', label: 'Planned', color: 'var(--cat-border-strong, var(--cat-ink-3))' },
  { stage: 'skipped', label: 'Skipped', color: 'var(--cat-hover)' },
]

export interface ArticleData {
  /** The month's planned topics. */
  topics: SatelliteTopic[]
  /** Article drafts awaiting the owner, and approved ones not published yet. */
  drafts: AgentAction[]
  /** Articles that are live. */
  published: SatelliteArticle[]
}

/** Drafts still waiting for the owner's decision. */
export function toReview(drafts: AgentAction[]): AgentAction[] {
  return drafts.filter(draft => draft.state === 'awaiting_approval')
}

interface Known {
  live: Set<number>
  review: Set<number>
  approved: Set<number>
}

function known({ drafts, published }: ArticleData): Known {
  const waiting = toReview(drafts)
  return {
    live: new Set(published.map(article => article.taskId)),
    review: new Set(waiting.map(draft => draft.task.id)),
    approved: new Set(drafts.filter(d => !waiting.includes(d)).map(draft => draft.task.id)),
  }
}

/** Where one topic stands. A skipped topic stays skipped whatever else is known. */
function stageOf(topic: SatelliteTopic, ids: Known): TopicStage {
  if (topic.skipped) return 'skipped'
  if (ids.live.has(topic.taskId)) return 'published'
  if (ids.review.has(topic.taskId)) return 'review'
  if (ids.approved.has(topic.taskId)) return 'approved'
  return topic.editable ? 'planned' : 'writing'
}

/** The month's topics by where each stands. Every stage is listed, so the legend never jumps. */
export function stageSplit(data: ArticleData): Slice[] {
  const ids = known(data)
  const counts = new Map<TopicStage, number>()
  for (const topic of data.topics) {
    const stage = stageOf(topic, ids)
    counts.set(stage, (counts.get(stage) ?? 0) + 1)
  }
  return STAGES.map(({ stage, label, color }) => ({
    key: stage,
    label,
    color,
    count: counts.get(stage) ?? 0,
  }))
}

type GoogleState = 'indexed' | 'not_indexed' | 'unchecked'

function googleState(article: SatelliteArticle): GoogleState {
  const check = article.check
  if (!check || check.error || !check.propertyFound) return 'unchecked'
  return check.indexed ? 'indexed' : 'not_indexed'
}

/** Live articles by what Google's last check said about each. */
export function googleSplit(published: SatelliteArticle[]): Slice[] {
  const count = (state: GoogleState): number =>
    published.filter(article => googleState(article) === state).length
  return [
    { key: 'indexed', label: 'On Google', color: GREEN, count: count('indexed') },
    { key: 'not_indexed', label: 'Not on Google yet', color: YELLOW, count: count('not_indexed') },
    { key: 'unchecked', label: 'Not checked yet', color: MUTED, count: count('unchecked') },
  ]
}

/** Clicks from Google across the live articles, from each one's last check. */
export function googleClicks(published: SatelliteArticle[]): number {
  return published.reduce((sum, article) => sum + (article.check?.clicks ?? 0), 0)
}

/** How many articles went live on each of the last `days` days up to `today`, oldest first. */
export function publishedByDay(
  published: SatelliteArticle[],
  today: string,
  days: number,
): DayCount[] {
  return countByDay(
    published.map(article => article.publishedAt),
    today,
    days,
  )
}
