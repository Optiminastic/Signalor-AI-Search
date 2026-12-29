/**
 * "AI Sentiment" for the Overview: the tone of the AI answers that name you, overall
 * and per engine. Pure: no React.
 */
import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'

export type Tone = 'notIdentified' | 'neutral' | 'negative' | 'positive'
/** In the order they are shown. */
export const TONES: Tone[] = ['notIdentified', 'neutral', 'negative', 'positive']

export const TONE_LABEL: Record<Tone, string> = {
  notIdentified: 'Not Identified',
  neutral: 'Neutral',
  negative: 'Negative',
  positive: 'Positive',
}

export interface ToneSplit {
  notIdentified: number
  neutral: number
  negative: number
  positive: number
  /** Answers counted (those that name you). */
  total: number
}

export interface EngineTone {
  engine: string
  split: ToneSplit
}

export interface SentimentBreakdown {
  overall: ToneSplit
  byEngine: EngineTone[]
}

/** An answer saved without a readable tone is not identified (the score counts it as 0). */
export function toneOf(sentiment: string): Tone {
  const value = sentiment.trim().toLowerCase()
  if (value === 'positive' || value === 'neutral' || value === 'negative') return value
  return 'notIdentified'
}

const empty = (): ToneSplit => ({
  notIdentified: 0,
  neutral: 0,
  negative: 0,
  positive: 0,
  total: 0,
})

function add(split: ToneSplit, tone: Tone): void {
  split[tone] += 1
  split.total += 1
}

/**
 * The tone of every answer that names you, overall and per engine. Engines follow
 * `engineOrder` (the engine card's order) where they appear in it.
 */
export function sentimentBreakdown(
  prompts: TrackedPrompt[],
  engineOrder: string[] = [],
): SentimentBreakdown {
  const overall = empty()
  const engines = new Map<string, ToneSplit>()
  for (const result of prompts.flatMap(p => p.results)) {
    if (!result.mentioned) continue
    const tone = toneOf(result.sentiment)
    add(overall, tone)
    const split = engines.get(result.engine) ?? empty()
    add(split, tone)
    engines.set(result.engine, split)
  }
  const rank = (engine: string): number => {
    const at = engineOrder.indexOf(engine)
    return at < 0 ? engineOrder.length : at
  }
  const byEngine = [...engines.entries()]
    .map(([engine, split]) => ({ engine, split }))
    .sort((a, b) => rank(a.engine) - rank(b.engine))
  return { overall, byEngine }
}

/** A tone's share of a split, 0-100, whole number. */
export function toneShare(split: ToneSplit, tone: Tone): number {
  return split.total > 0 ? Math.round((split[tone] / split.total) * 100) : 0
}

/** The band a -100 to 100 sentiment score falls in (neutral answers score 50). */
export function scoreBand(score: number): Exclude<Tone, 'notIdentified'> {
  if (score >= 60) return 'positive'
  return score < 40 ? 'negative' : 'neutral'
}
