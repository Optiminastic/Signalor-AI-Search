/**
 * "Visibility by engine" for the Overview: the brand's visibility on each AI engine
 * in the latest analysis, its rank there among the tracked brands, and the change
 * since the analysis before. Pure: no React.
 */
import type { VisibilityMatrix } from '@/lib/api/prompts'

export interface EngineEntry {
  /** Engine key as the analysis reports it, e.g. "chatgpt". */
  engine: string
  /** Your visibility on this engine (0-100), one decimal. */
  value: number
  /** Your visibility on it in the analysis before; null when it wasn't measured then. */
  previous: number | null
  /** Your place among the tracked brands on this engine (1 = most visible). */
  rank: number
  /** How many brands were measured on this engine. */
  of: number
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

export interface EngineSummary {
  /** Mean of your visibility across engines, one decimal. */
  average: number
  /** Your strongest engine. */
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
  return {
    average: mean(engines.map(e => e.value)),
    best: [...engines].sort((a, b) => b.value - a.value)[0],
    change: compared.length ? mean(compared.map(e => e.value - (e.previous ?? 0))) : null,
    averageRank: engines.length ? mean(engines.map(e => e.rank)) : null,
  }
}
