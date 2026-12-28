// What the Prompts page's filter row does to the list.
//
// Engine, type, intent and date decide which answers the page is about, so the diagrams
// follow them. Search and result only narrow the table: a gauge of "prompts that name
// you" would always read 100%.

import {
  ALL_DATES,
  matchesDateFilter,
  type DateFilter,
} from '@/features/catalyst/components/prompt-tracker/PromptDateFilter'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { rankedPosition } from '@/features/catalyst/rank-position'

export type ResultFilter = '' | 'named' | 'never' | 'competitor'

export interface PromptListFilters {
  search: string
  /** Engine key, '' for all of them. */
  engine: string
  result: ResultFilter
  /** organic | branded | competitive, '' for all. */
  type: string
  /** informational | transactional, '' for all. */
  intent: string
  date: DateFilter
}

export const NO_FILTERS: PromptListFilters = {
  search: '',
  engine: '',
  result: '',
  type: '',
  intent: '',
  date: ALL_DATES,
}

const BRANDED = 'branded'

/** "Branded" covers both ways a prompt can name the brand: its type or its intent. */
export function matchesType(
  prompt: Pick<TrackedPrompt, 'intent' | 'promptType'>,
  type: string,
): boolean {
  if (!type) return true
  const own = prompt.promptType.toLowerCase()
  if (type === BRANDED) return own === BRANDED || prompt.intent.toLowerCase() === 'brand'
  return own === type
}

export function matchesResult(prompt: TrackedPrompt, result: ResultFilter): boolean {
  if (result === 'named') return prompt.mentions > 0
  // Still waiting for its first answers is not the same as never named.
  if (result === 'never') return prompt.runs > 0 && prompt.mentions === 0
  if (result === 'competitor') {
    return prompt.results.some(r => r.citations.some(c => c.isCompetitor))
  }
  return true
}

/** The newest answer per engine. An empty answer measured nothing, so it never counts. */
export function currentAnswers(results: PromptEngineResult[]): PromptEngineResult[] {
  const byEngine = new Map<string, PromptEngineResult>()
  for (const r of results) {
    if (!r.snippet) continue
    const seen = byEngine.get(r.engine)
    const newer =
      !seen || r.checkedAt > seen.checkedAt || (r.checkedAt === seen.checkedAt && r.id > seen.id)
    if (newer) byEngine.set(r.engine, r)
  }
  return [...byEngine.values()]
}

/** The prompt as one engine sees it: its numbers come from that engine's newest answer. */
export function forEngine(prompt: TrackedPrompt, engine: string): TrackedPrompt {
  if (!engine) return prompt
  const results = prompt.results.filter(r => r.engine === engine)
  const answer = currentAnswers(results)[0]
  const mentions = answer?.mentioned ? 1 : 0
  return {
    ...prompt,
    results,
    runs: answer ? 1 : 0,
    mentions,
    visibility: mentions * 100,
    avgPosition: rankedPosition(answer?.position ?? null),
    cited: results.some(r => r.brandCited),
    sentiment: answer?.sentiment ?? '',
  }
}

function lastCheck(prompt: TrackedPrompt): number {
  return prompt.results.reduce((max, r) => {
    const time = r.checkedAt ? new Date(r.checkedAt).getTime() : 0
    return Math.max(max, time)
  }, 0)
}

/** Prompts the page is about, for every engine: what the engine bars compare. */
export function promptsInScope(
  prompts: TrackedPrompt[],
  filters: PromptListFilters,
): TrackedPrompt[] {
  return prompts.filter(p => {
    const checked = lastCheck(p)
    return (
      matchesType(p, filters.type) &&
      (!filters.intent || p.intent.toLowerCase() === filters.intent) &&
      (checked === 0 || matchesDateFilter(checked, filters.date))
    )
  })
}

/** The rows left in the table after search and result. */
export function listedPrompts(
  prompts: TrackedPrompt[],
  filters: Pick<PromptListFilters, 'search' | 'result'>,
): TrackedPrompt[] {
  const wanted = filters.search.trim().toLowerCase()
  return prompts.filter(
    p => (!wanted || p.prompt.toLowerCase().includes(wanted)) && matchesResult(p, filters.result),
  )
}

export function neverNamed(prompts: TrackedPrompt[]): number {
  return prompts.filter(p => matchesResult(p, 'never')).length
}
