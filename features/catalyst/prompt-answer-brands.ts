// Which tracked brands (yours and your competitors) appear in an AI answer.
//
// Your own brand uses the backend's flags (`mentioned`, `brandCited`), which
// are the authoritative calls. Competitors are matched here: named when their
// name or domain appears in the answer text, cited when one of the answer's
// sources is on their domain. Rank is the order brands are first named in.

import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'

export interface TrackedBrand {
  name: string
  domain: string
  isBrand: boolean
}

export interface AnswerBrand extends TrackedBrand {
  mentioned: boolean
  cited: boolean
  /** 1-based order of first mention among the brands this answer names. */
  rank: number | null
  /** How many times the answer names the brand, by name or domain. */
  mentions: number
}

export interface BrandRate extends TrackedBrand {
  /** Share of answers that name the brand, 0-100. */
  mentionedPct: number
  /** Share of answers that cite the brand's domain as a source, 0-100. */
  citedPct: number
}

export interface AnswerInput {
  text: string
  result: PromptEngineResult
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Names shorter than this are matched as written: loosening "Cint" would find "c int". */
const LOOSE_MIN = 6
const SEPARATOR = "[\\s\\-.&'’]?"

/**
 * A brand name as answers write it: "Acme Printing Store" and "AcmePrinting-Store" are one name,
 * so spaces and hyphens between its letters don't matter.
 */
function nameSource(name: string): string {
  const letters = name.match(/[\p{L}\p{N}]/gu) ?? []
  return letters.length < LOOSE_MIN ? escapeRegExp(name) : letters.join(SEPARATOR)
}

function sources(brand: TrackedBrand): string[] {
  const name = brand.name.trim()
  return [
    ...(name.length < 2 ? [] : [nameSource(name)]),
    ...(brand.domain.length < 2 ? [] : [escapeRegExp(brand.domain)]),
  ]
}

type Span = [start: number, end: number]

/** Every whole-word hit of the brand's name or domain, in text order. */
function brandSpans(text: string, brand: TrackedBrand): Span[] {
  return sources(brand)
    .flatMap(source => {
      const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])(${source})(?=$|[^\\p{L}\\p{N}])`, 'giu')
      return [...text.matchAll(pattern)].map((m): Span => {
        const start = (m.index ?? 0) + (m[1] ?? '').length
        return [start, start + (m[2] ?? '').length]
      })
    })
    .sort((a, b) => a[0] - b[0])
}

/**
 * How many times the answer names the brand, by name or domain.
 * A name inside its own domain ("Cint" in "cint.com") is one mention, so
 * overlapping hits are merged before counting.
 */
export function countMentions(text: string, brand: TrackedBrand): number {
  let count = 0
  let reach = -1
  for (const [start, end] of brandSpans(text, brand)) {
    if (start >= reach) count += 1
    reach = Math.max(reach, end)
  }
  return count
}

/** Where the answer first names the brand (by name or domain), or -1. */
export function mentionIndex(text: string, brand: TrackedBrand): number {
  return brandSpans(text, brand)[0]?.[0] ?? -1
}

function citesDomain(result: PromptEngineResult, domain: string): boolean {
  if (!domain) return false
  return result.citations.some(c => c.domain === domain || c.domain.endsWith(`.${domain}`))
}

interface Matched {
  brand: TrackedBrand
  index: number
  cited: boolean
  mentions: number
}

function match({ text, result }: AnswerInput, brand: TrackedBrand): Matched {
  const index = mentionIndex(text, brand)
  const found = countMentions(text, brand)
  if (!brand.isBrand) {
    return { brand, index, cited: citesDomain(result, brand.domain), mentions: found }
  }
  // The backend's call wins for your own brand; keep the text position for ranking.
  // When it says mentioned but the text has no match (an alias), it still counts as one.
  const named = result.mentioned ? Math.max(index, 0) : -1
  return {
    brand,
    index: result.mentioned && index < 0 ? Number.MAX_SAFE_INTEGER : named,
    cited: result.brandCited,
    mentions: result.mentioned ? Math.max(found, 1) : 0,
  }
}

function order(a: AnswerBrand, b: AnswerBrand): number {
  if (a.isBrand !== b.isBrand) return a.isBrand ? -1 : 1
  const rankA = a.rank ?? Number.MAX_SAFE_INTEGER
  const rankB = b.rank ?? Number.MAX_SAFE_INTEGER
  if (rankA !== rankB) return rankA - rankB
  return Number(b.cited) - Number(a.cited)
}

/** Every tracked brand for one answer: named, cited and ranked. */
export function answerBrands({
  text,
  result,
  brands,
}: AnswerInput & { brands: TrackedBrand[] }): AnswerBrand[] {
  const matched = brands.map(brand => match({ text, result }, brand))
  const named = matched.filter(m => m.index >= 0).sort((a, b) => a.index - b.index)
  const rankOf = new Map(named.map((m, i) => [m.brand, i + 1]))
  return matched
    .map(m => ({
      ...m.brand,
      mentioned: m.index >= 0,
      cited: m.cited,
      rank: rankOf.get(m.brand) ?? null,
      mentions: m.mentions,
    }))
    .sort(order)
}

function mentionsLabel(count: number): string {
  return `${count} ${count === 1 ? 'mention' : 'mentions'}`
}

/** "4 mentions", "1 mention and cited", "Cited" or "Not mentioned". */
export function presenceLabel(brand: AnswerBrand): string {
  if (brand.mentioned && brand.cited) return `${mentionsLabel(brand.mentions)} and cited`
  if (brand.mentioned) return mentionsLabel(brand.mentions)
  if (brand.cited) return 'Cited'
  return 'Not mentioned'
}

function pct(part: number, total: number): number {
  return total ? Math.round((100 * part) / total) : 0
}

/** Each brand's share of answers that name it and cite it, most-mentioned first. */
export function brandRates(answers: AnswerInput[], brands: TrackedBrand[]): BrandRate[] {
  const perAnswer = answers.map(answer => answerBrands({ ...answer, brands }))
  return brands
    .map(brand => {
      const hits = perAnswer.map(list =>
        list.find(b => b.name === brand.name && b.domain === brand.domain),
      )
      return {
        ...brand,
        mentionedPct: pct(hits.filter(h => h?.mentioned).length, answers.length),
        citedPct: pct(hits.filter(h => h?.cited).length, answers.length),
      }
    })
    .sort(
      (a, b) =>
        b.mentionedPct - a.mentionedPct || b.citedPct - a.citedPct || a.name.localeCompare(b.name),
    )
}

/** Your share of all brand mentions across the answers, 0-100. */
export function shareOfVoice(rates: BrandRate[]): number {
  const total = rates.reduce((sum, rate) => sum + rate.mentionedPct, 0)
  const own = rates.filter(rate => rate.isBrand).reduce((sum, rate) => sum + rate.mentionedPct, 0)
  return pct(own, total)
}
