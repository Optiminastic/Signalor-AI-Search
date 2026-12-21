/**
 * "Visibility by engine" for the Overview: the brand's visibility on each AI engine
 * in the latest analysis, its rank there among the tracked brands, and the change
 * since the analysis before. Pure: no React.
 */
import type { PromptPerformance } from '@/features/catalyst/overview-prompts'
import type { VisibilityMatrix } from '@/lib/api/prompts'

export interface EngineEntry {
  /** Engine key as the analysis reports it, e.g. "chatgpt". */
  engine: string
  /** Your visibility on this engine (0-100), one decimal. */
  value: number
  /** Your visibility on it in the analysis before; null when it wasn't measured then. */
  previous: number | null
  /** Your place among the tracked brands on this engine (1 = most visible); null when unknown. */
  rank: number | null
  /** How many brands were measured on this engine; null when unknown. */
  of: number | null
}

/** "ChatGPT" -> "chatgpt": the engine keys the Overview's logos and labels use. */
export function engineKey(engine: string): string {
  return engine.toLowerCase().replace(/\s+/g, '')
}

const round = (v: number): number => Math.round(v * 10) / 10

function brandCell(matrix: VisibilityMatrix | undefined, engine: string): number | null {
  const value = matrix?.rows.find(r => r.is_brand)?.cells[engine]
  return value === undefined ? null : value
}

/** 1 + how many brands beat yours on this engine (ties share a place). */
function rankOn(matrix: VisibilityMatrix, engine: string, value: number): number {
  return 1 + matrix.rows.filter(r => !r.is_brand && (r.cells[engine] ?? 0) > value).length
}

/** One entry per engine in the latest analysis, your strongest engine first. */
export function engineBreakdown(
  latest: VisibilityMatrix | undefined,
  previous: VisibilityMatrix | undefined,
): EngineEntry[] {
  if (!latest) return []
  const entries: EngineEntry[] = []
  for (const engine of latest.engines) {
    const value = brandCell(latest, engine)
    if (value === null) continue
    const prior = brandCell(previous, engine)
    entries.push({
      engine,
      value: round(value),
      previous: prior === null ? null : round(prior),
      rank: rankOn(latest, engine, value),
      of: latest.rows.filter(r => r.cells[engine] !== undefined).length,
    })
  }
  return entries.sort((a, b) => b.value - a.value)
}

/**
 * Your visibility per engine as the Prompt performance answers show it, so the two cards
 * cannot disagree. The analysis snapshot only lends its rank and change, and only when it
 * measured the same number; an engine that has not answered is left out.
 */
export function engineBreakdownFromAnswers(
  answers: PromptPerformance,
  snapshot: EngineEntry[],
): EngineEntry[] {
  const entries: EngineEntry[] = []
  answers.engines.forEach((engine, i) => {
    const hits = answers.prompts.map(p => p.hits[i] ?? 'none').filter(h => h !== 'none')
    if (hits.length === 0) return
    const key = engineKey(engine)
    const value = round((hits.filter(h => h === 'named').length / hits.length) * 100)
    const same = snapshot.find(s => engineKey(s.engine) === key && round(s.value) === value)
    entries.push({
      engine: key,
      value,
      previous: same?.previous ?? null,
      rank: same?.rank ?? null,
      of: same?.of ?? null,
    })
  })
  return entries.sort((a, b) => b.value - a.value)
}

export interface EngineSummary {
  /** Mean of your visibility across engines, one decimal. */
  average: number
  /** Your strongest engine; undefined when no engine names you. */
  best: EngineEntry | undefined
  /** Mean change in points over engines measured last time too; null when none were. */
  change: number | null
  /** Mean of your rank across engines, one decimal; null without engines. */
  averageRank: number | null
}

/** The three headline numbers over the engines. */
export function engineSummary(engines: EngineEntry[]): EngineSummary {
  const mean = (values: number[]): number =>
    round(values.reduce((sum, v) => sum + v, 0) / Math.max(1, values.length))
  const compared = engines.filter(e => e.previous !== null)
  const ranks = engines.flatMap(e => (e.rank === null ? [] : [e.rank]))
  return {
    average: mean(engines.map(e => e.value)),
    best: [...engines].filter(e => e.value > 0).sort((a, b) => b.value - a.value)[0],
    change: compared.length ? mean(compared.map(e => e.value - (e.previous ?? 0))) : null,
    averageRank: ranks.length ? mean(ranks) : null,
  }
}
