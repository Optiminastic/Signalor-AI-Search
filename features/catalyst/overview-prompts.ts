/**
 * "Prompt performance" for the Overview: each tracked prompt with which engines
 * named the brand for it, its visibility and average position. Pure: no React.
 */
import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { rankedPosition } from '@/features/catalyst/rank-position'

/** Whether one engine named the brand for a prompt; 'none' when it hasn't answered yet. */
export type EngineHit = 'named' | 'missed' | 'none'

export interface PromptEntry {
  id: number
  prompt: string
  /** Share of answers naming you, 0-100. */
  visibility: number
  /** Your average position in answers that name you; null when none did. */
  avgPosition: number | null
  /** One per engine in `PromptPerformance.engines`, same order. */
  hits: EngineHit[]
}

export interface PromptPerformance {
  /** Every engine that answered any prompt, in first-seen order: the logo columns. */
  engines: string[]
  /** Best prompts first. */
  prompts: PromptEntry[]
  /** Prompts at least one engine named you for. */
  named: number
}

function enginesOf(prompts: TrackedPrompt[]): string[] {
  const seen = new Set<string>()
  for (const p of prompts) for (const r of p.results) seen.add(r.engine)
  return [...seen]
}

function hitsFor(prompt: TrackedPrompt, engines: string[]): EngineHit[] {
  return engines.map(engine => {
    const result = prompt.results.find(r => r.engine === engine)
    if (!result) return 'none'
    return result.mentioned ? 'named' : 'missed'
  })
}

/** The prompts ranked by visibility (then position), with a hit per engine. */
export function promptPerformance(prompts: TrackedPrompt[]): PromptPerformance {
  const engines = enginesOf(prompts)
  const entries = prompts.map(p => ({
    id: p.id,
    prompt: p.prompt,
    visibility: p.visibility,
    avgPosition: rankedPosition(p.avgPosition),
    hits: hitsFor(p, engines),
  }))
  entries.sort(
    (a, b) =>
      b.visibility - a.visibility ||
      (a.avgPosition ?? Number.POSITIVE_INFINITY) - (b.avgPosition ?? Number.POSITIVE_INFINITY),
  )
  return {
    engines,
    prompts: entries,
    named: entries.filter(e => e.hits.includes('named')).length,
  }
}

/** A prompt is "strong" when at least this share of its answers name you. */
export const STRONG_AT = 60

export interface PromptBuckets {
  /** Named in at least STRONG_AT% of answers. */
  strong: number
  /** Named sometimes, below STRONG_AT%. */
  partial: number
  /** Never named. */
  missing: number
}

/** How many prompts are strong, partial or not naming you at all. */
export function promptBuckets(prompts: PromptEntry[]): PromptBuckets {
  const strong = prompts.filter(p => p.visibility >= STRONG_AT).length
  const missing = prompts.filter(p => p.visibility === 0).length
  return { strong, partial: prompts.length - strong - missing, missing }
}

/** Your average position over prompts that name you, one decimal; null when none do. */
export function averagePosition(prompts: PromptEntry[]): number | null {
  const placed = prompts.flatMap(p => {
    const position = rankedPosition(p.avgPosition)
    return position === null ? [] : [position]
  })
  if (placed.length === 0) return null
  return Math.round((placed.reduce((sum, v) => sum + v, 0) / placed.length) * 10) / 10
}

export interface AnswerBar {
  key: string
  prompt: string
  engine: string
  named: boolean
}

/**
 * Every answer the engines gave to your prompts, one bar each: answers that named
 * you first, grouped by engine in `engineOrder` (so colours line up with the engine
 * card), then the rest. Engines that haven't answered yet are left out.
 */
/** The engine whose rows are Google search results (backend prompt_kpis.NON_AI_ENGINES). */
const NON_AI_ENGINE = 'google'

export function answerBars(
  performance: PromptPerformance,
  engineOrder: string[] = [],
): AnswerBar[] {
  const bars = performance.prompts.flatMap(p =>
    performance.engines.flatMap((engine, i) => {
      const hit = p.hits[i] ?? 'none'
      // Google rows are search results, not AI answers: the AI visibility card leaves
      // them out too, so both cards count the same answers.
      if (hit === 'none' || engine === NON_AI_ENGINE) return []
      return [{ key: `${p.id}-${engine}`, prompt: p.prompt, engine, named: hit === 'named' }]
    }),
  )
  const rank = (engine: string): number => {
    const at = engineOrder.indexOf(engine)
    return at < 0 ? engineOrder.length + performance.engines.indexOf(engine) : at
  }
  const named = bars.filter(b => b.named).sort((a, b) => rank(a.engine) - rank(b.engine))
  return [...named, ...bars.filter(b => !b.named)]
}
