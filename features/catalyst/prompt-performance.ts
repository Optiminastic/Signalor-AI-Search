// What a prompt's Performance tab shows, worked out from the same answers the Overview counts:
// each engine's latest answer per day. Pure.
//
// "Mentioned you" and "Cited your site" are the backend's calls, as everywhere else. "Who comes
// first" treats every brand alike: the first place its name or domain appears in the answer.

import { mentionIndex, type TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'
import { onBrandSite, type TrendPoint } from '@/features/catalyst/prompt-trend'
import { rankedPosition } from '@/features/catalyst/rank-position'

export interface PromptAnswers {
  /** Days with answers, oldest first. */
  points: TrendPoint[]
  texts: Map<number, string>
  /** Your brand first. */
  brands: TrackedBrand[]
}

/** One engine on one day; `result` is undefined when it gave no answer that day. */
export interface DayAnswer {
  key: string
  time: number
  result: PromptEngineResult | undefined
}

export interface FirstNamed {
  /** Index into `brands`. */
  brand: number
  answers: number
}

export interface EngineRow {
  engine: string
  label: string
  days: DayAnswer[]
  answers: number
  mentioned: number
  cited: number
  avgPosition: number | null
  /** The brands named first in most of this engine's answers; more than one is a tie. */
  first: FirstNamed[]
}

export type Outcome = 'you' | 'rival' | 'neither'

export interface ComparedAnswer {
  key: string
  time: number
  engine: string
  label: string
  outcome: Outcome
}

export interface RivalRow {
  /** Index into `brands`. */
  brand: number
  name: string
  you: number
  rival: number
  neither: number
  /** Newest first. */
  answers: ComparedAnswer[]
}

export interface CitationSplit {
  yours: number
  competitors: number
  others: number
  total: number
}

const NOT_NAMED = Number.POSITIVE_INFINITY

/** Where each brand is first named in one answer; Infinity when it isn't. */
export function namePlaces(
  result: PromptEngineResult,
  text: string,
  brands: TrackedBrand[],
): number[] {
  return brands.map(brand => {
    const at = mentionIndex(text, brand)
    if (at >= 0) return at
    // The backend knows other spellings of your name: named, but we can't tell where.
    return brand.isBrand && result.mentioned ? Number.MAX_SAFE_INTEGER : NOT_NAMED
  })
}

function placesOf(result: PromptEngineResult, data: PromptAnswers): number[] {
  return namePlaces(result, data.texts.get(result.id) ?? result.snippet, data.brands)
}

/** The brand an answer names before any other tracked brand; -1 when it names none. */
function firstBrand(places: number[]): number {
  const best = Math.min(...places)
  return best === NOT_NAMED ? -1 : places.indexOf(best)
}

export function allAnswers(points: TrendPoint[]): PromptEngineResult[] {
  return points.flatMap(p => p.answers)
}

function mostOftenFirst(results: PromptEngineResult[], data: PromptAnswers): FirstNamed[] {
  const counts = data.brands.map(() => 0)
  for (const result of results) {
    const brand = firstBrand(placesOf(result, data))
    if (brand >= 0) counts[brand] = (counts[brand] ?? 0) + 1
  }
  const best = Math.max(0, ...counts)
  if (best === 0) return []
  return counts.flatMap((answers, brand) => (answers === best ? [{ brand, answers }] : []))
}

function average(values: number[]): number | null {
  if (values.length === 0) return null
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10
}

/** One row per engine, in the order given. */
export function engineRows(
  engines: { engine: string; label: string }[],
  data: PromptAnswers,
): EngineRow[] {
  return engines.map(({ engine, label }) => {
    const days = data.points.map(p => ({
      key: p.key,
      time: p.time,
      result: p.answers.find(a => a.engine === engine),
    }))
    const results = days.flatMap(d => d.result ?? [])
    return {
      engine,
      label,
      days,
      answers: results.length,
      mentioned: results.filter(r => r.mentioned).length,
      cited: results.filter(r => r.brandCited).length,
      avgPosition: average(results.flatMap(r => rankedPosition(r.position) ?? [])),
      first: mostOftenFirst(results, data),
    }
  })
}

function outcome(you: number, rival: number): Outcome {
  if (you === NOT_NAMED && rival === NOT_NAMED) return 'neither'
  return you <= rival ? 'you' : 'rival'
}

interface Placed {
  time: number
  key: string
  result: PromptEngineResult
  places: number[]
}

/** Every answer with where it names each brand, newest first. */
function placedAnswers(data: PromptAnswers): Placed[] {
  return [...data.points]
    .reverse()
    .flatMap(({ key, time, answers }) =>
      answers.map(result => ({ key, time, result, places: placesOf(result, data) })),
    )
}

function compared(
  { key, time, result, places }: Placed,
  you: number,
  brand: number,
): ComparedAnswer {
  const ends = outcome(places[you] ?? NOT_NAMED, places[brand] ?? NOT_NAMED)
  return { key, time, engine: result.engine, label: result.engineLabel, outcome: ends }
}

/** You against each tracked competitor, the ones most often ahead of you first. */
export function rivalRows(data: PromptAnswers): RivalRow[] {
  const you = data.brands.findIndex(b => b.isBrand)
  if (you < 0) return []
  const placed = placedAnswers(data)
  return data.brands
    .flatMap((brand, i) => {
      if (brand.isBrand) return []
      const answers = placed.map(p => compared(p, you, i))
      const count = (which: Outcome): number => answers.filter(a => a.outcome === which).length
      return [
        {
          brand: i,
          name: brand.name,
          you: count('you'),
          rival: count('rival'),
          neither: count('neither'),
          answers,
        },
      ]
    })
    .sort((a, b) => b.rival - a.rival || a.neither - b.neither)
}

/** Whose sites the answers use as sources. */
export function citationSplit(data: PromptAnswers): CitationSplit {
  const split = { yours: 0, competitors: 0, others: 0, total: 0 }
  for (const citation of allAnswers(data.points).flatMap(r => r.citations)) {
    const owner = data.brands.find(b => onBrandSite(citation, b))
    if (citation.isBrand || owner?.isBrand) split.yours += 1
    else if (citation.isCompetitor || owner) split.competitors += 1
    else split.others += 1
    split.total += 1
  }
  return split
}

/** In how many answers you are named before every tracked competitor. */
export function firstOfAll(data: PromptAnswers): number {
  const you = data.brands.findIndex(b => b.isBrand)
  return allAnswers(data.points).filter(r => firstBrand(placesOf(r, data)) === you).length
}
