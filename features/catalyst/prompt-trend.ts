// Day-by-day counts for one prompt's Overview charts: how many times each tracked
// brand is named, and how many links each brand's site gets, across that day's answers.
//
// A day counts each engine's latest answer that day once, so a re-run on the same
// day replaces the earlier answer instead of doubling the numbers. Mentions use
// `answerBrands`, the same matching the "In this answer" table uses, so a day on the
// chart adds up to its answers.

import { answerBrands, type TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import type { Citation, PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'

/** Fixed colour per tracked brand, in tracking order (yours first). Checked for colour blindness. */
export const BRAND_COLORS: readonly string[] = [
  '#e04a3d',
  '#2f6bd8',
  '#00b894',
  '#f2a600',
  '#6a4ce2',
  '#ee7fac',
  '#008a17',
]
/** Brands past the seventh share one grey. */
export const OTHER_COLOR = '#8a8a92'

/** The four AI engines, in the order the engine buttons show them. */
export const ENGINE_ORDER: readonly string[] = ['chatgpt', 'gemini', 'perplexity', 'claude']

export function brandColor(index: number): string {
  return BRAND_COLORS[index] ?? OTHER_COLOR
}

export interface TrendPoint {
  /** Local calendar day, `yyyy-mm-dd`. */
  key: string
  /** Midnight of that day, ms. */
  time: number
  answers: PromptEngineResult[]
  /** Per brand, in the brands' order. */
  mentions: number[]
  citations: number[]
  /** Per brand, how many of the day's answers name it, and how many link to its site. */
  namedIn: number[]
  citedIn: number[]
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

/** Local calendar day of an ISO time, `yyyy-mm-dd`; '' when it can't be read. */
export function dayKey(iso: string): string {
  const date = new Date(iso)
  if (!iso || Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function dayTime(key: string): number {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y ?? 0, (m ?? 1) - 1, d ?? 1).getTime()
}

/** Each engine's latest answer, in engine order. */
export function latestPerEngine(results: PromptEngineResult[]): PromptEngineResult[] {
  const byEngine = new Map<string, PromptEngineResult>()
  for (const r of results) {
    const seen = byEngine.get(r.engine)
    if (!seen || (r.checkedAt || '') > (seen.checkedAt || '')) byEngine.set(r.engine, r)
  }
  const rank = (engine: string): number => {
    const i = ENGINE_ORDER.indexOf(engine)
    return i < 0 ? ENGINE_ORDER.length : i
  }
  return [...byEngine.values()].sort((a, b) => rank(a.engine) - rank(b.engine))
}

/** Is this source a page on the brand's own site? */
export function onBrandSite(citation: Citation, brand: TrackedBrand): boolean {
  if (brand.isBrand && citation.isBrand) return true
  const domain = brand.domain
  return Boolean(domain) && (citation.domain === domain || citation.domain.endsWith(`.${domain}`))
}

/** Links to the brand's site among one answer's sources. */
export function citationCount(result: PromptEngineResult, brand: TrackedBrand): number {
  return result.citations.filter(c => onBrandSite(c, brand)).length
}

/** How many times each brand is named in one answer, in the brands' order. */
export function mentionCounts(
  result: PromptEngineResult,
  text: string,
  brands: TrackedBrand[],
): number[] {
  const found = answerBrands({ text, result, brands })
  return brands.map(b => found.find(f => f.name === b.name && f.domain === b.domain)?.mentions ?? 0)
}

function hits(rows: number[][], width: number): number[] {
  return Array.from({ length: width }, (_, i) => rows.filter(row => (row[i] ?? 0) > 0).length)
}

function sum(rows: number[][], width: number): number[] {
  return Array.from({ length: width }, (_, i) => rows.reduce((t, row) => t + (row[i] ?? 0), 0))
}

/** One point per day with answers, oldest first. */
export function buildTrend(
  results: PromptEngineResult[],
  texts: Map<number, string>,
  brands: TrackedBrand[],
): TrendPoint[] {
  const byDay = new Map<string, PromptEngineResult[]>()
  for (const r of results) {
    const key = dayKey(r.checkedAt)
    if (key) byDay.set(key, [...(byDay.get(key) ?? []), r])
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, list]) => {
      const answers = latestPerEngine(list)
      const named = answers.map(a => mentionCounts(a, texts.get(a.id) ?? a.snippet, brands))
      const cited = answers.map(a => brands.map(b => citationCount(a, b)))
      return {
        key,
        time: dayTime(key),
        answers,
        mentions: sum(named, brands.length),
        citations: sum(cited, brands.length),
        namedIn: hits(named, brands.length),
        citedIn: hits(cited, brands.length),
      }
    })
}

export interface TrendHeadline {
  /** Your count on the latest day with answers. */
  count: number
  /** Answers that day that name you (or link to you), and all of that day's answers. */
  inAnswers: number
  answers: number
  time: number
  /** Against the day before it with answers; null when there is none. */
  change: number | null
  sinceTime: number | null
}

/** Your number on the latest day, and how it moved. Null without answers or your brand. */
export function trendHeadline(
  points: TrendPoint[],
  brands: TrackedBrand[],
  metric: 'mentions' | 'citations',
): TrendHeadline | null {
  const you = brands.findIndex(b => b.isBrand)
  const last = points[points.length - 1]
  if (you < 0 || !last) return null
  const before = points[points.length - 2]
  const count = last[metric][you] ?? 0
  const within = metric === 'mentions' ? last.namedIn : last.citedIn
  return {
    count,
    inAnswers: within[you] ?? 0,
    answers: last.answers.length,
    time: last.time,
    change: before ? count - (before[metric][you] ?? 0) : null,
    sinceTime: before ? before.time : null,
  }
}

const STEPS = [1, 2, 3, 5, 10, 15, 20, 25, 50, 100, 200, 250, 500, 1000]

/** Gridline values from 0: at most five lines on a round step that reaches `max`. */
export function niceTicks(max: number): number[] {
  const step = STEPS.find(s => s * 4 >= max) ?? Math.ceil(max / 4)
  const count = Math.max(1, Math.ceil(max / step))
  return Array.from({ length: count + 1 }, (_, i) => i * step)
}
