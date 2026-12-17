// What to do to win one tracked prompt, worked out only from its measured answers.
//
// Nothing here is guessed: each action points at something the engines actually
// did (a source they leaned on, a competitor they named instead of you).

import { answerBrands, type TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'

/** Sources and competitors shown as actions, most-used first. */
const MAX_SOURCES = 5
const MAX_RIVALS = 3

export interface EngineStanding {
  engine: string
  engineLabel: string
  /** Your rank in that engine's answer; null when it doesn't name you. */
  rank: number | null
  mentioned: boolean
}

export interface SourceAction {
  domain: string
  /** The most-cited page on that domain, to open and see how to get included. */
  url: string
  title: string
  answers: number
}

export interface RivalAction {
  name: string
  domain: string
  /** Answers that name the competitor but not you. */
  answersWithoutYou: number
  /** A page of theirs an engine cited, when one did. */
  citedUrl: string
}

export interface PromptActions {
  answers: number
  engines: EngineStanding[]
  sources: SourceAction[]
  rivals: RivalAction[]
  /** Engines that name you but not first: worth strengthening the answer. */
  notFirst: EngineStanding[]
}

export interface PromptActionInput {
  results: PromptEngineResult[]
  texts: Map<number, string>
  brands: TrackedBrand[]
}

function latestPerEngine(results: PromptEngineResult[]): PromptEngineResult[] {
  const byEngine = new Map<string, PromptEngineResult>()
  for (const result of results) {
    const seen = byEngine.get(result.engine)
    if (!seen || (result.checkedAt || '') > (seen.checkedAt || ''))
      byEngine.set(result.engine, result)
  }
  return [...byEngine.values()]
}

function standing(result: PromptEngineResult): EngineStanding {
  return {
    engine: result.engine,
    engineLabel: result.engineLabel,
    rank: result.mentioned ? result.position : null,
    mentioned: result.mentioned,
  }
}

function owned(domain: string, brands: TrackedBrand[]): boolean {
  return brands.some(b => b.domain && (domain === b.domain || domain.endsWith(`.${b.domain}`)))
}

interface SourceTally {
  answers: Set<number>
  pages: Map<string, { title: string; count: number }>
}

/** Third-party sites the engines used, excluding you and tracked competitors. */
export function sourceActions(
  results: PromptEngineResult[],
  brands: TrackedBrand[],
): SourceAction[] {
  const tally = new Map<string, SourceTally>()
  for (const result of results) {
    for (const c of result.citations) {
      if (!c.domain || c.isBrand || c.isCompetitor || owned(c.domain, brands)) continue
      const entry = tally.get(c.domain) ?? { answers: new Set<number>(), pages: new Map() }
      entry.answers.add(result.id)
      const page = entry.pages.get(c.url) ?? { title: c.title, count: 0 }
      page.count += 1
      entry.pages.set(c.url, page)
      tally.set(c.domain, entry)
    }
  }
  return [...tally.entries()]
    .map(([domain, { answers, pages }]) => {
      const [url, page] = [...pages.entries()].sort((a, b) => b[1].count - a[1].count)[0]
      return { domain, url, title: page.title, answers: answers.size }
    })
    .sort((a, b) => b.answers - a.answers || a.domain.localeCompare(b.domain))
    .slice(0, MAX_SOURCES)
}

function citedPage(results: PromptEngineResult[], domain: string): string {
  for (const result of results) {
    const hit = result.citations.find(
      c => domain && (c.domain === domain || c.domain.endsWith(`.${domain}`)),
    )
    if (hit) return hit.url
  }
  return ''
}

/** Competitors named in answers that leave you out. */
export function rivalActions({ results, texts, brands }: PromptActionInput): RivalAction[] {
  const counts = new Map<TrackedBrand, number>()
  for (const result of results) {
    const inAnswer = answerBrands({ text: texts.get(result.id) ?? result.snippet, result, brands })
    if (inAnswer.some(b => b.isBrand && b.mentioned)) continue
    for (const b of inAnswer) {
      if (b.isBrand || !b.mentioned) continue
      const key = brands.find(t => t.name === b.name && t.domain === b.domain)
      if (key) counts.set(key, (counts.get(key) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].name.localeCompare(b[0].name))
    .slice(0, MAX_RIVALS)
    .map(([brand, n]) => ({
      name: brand.name,
      domain: brand.domain,
      answersWithoutYou: n,
      citedUrl: citedPage(results, brand.domain),
    }))
}

export function buildPromptActions(input: PromptActionInput): PromptActions {
  const engines = latestPerEngine(input.results).map(standing)
  return {
    answers: input.results.length,
    engines,
    sources: sourceActions(input.results, input.brands),
    rivals: rivalActions(input),
    notFirst: engines.filter(e => e.mentioned && e.rank !== null && e.rank > 1),
  }
}

/** "ChatGPT and Gemini" / "ChatGPT, Gemini and Claude". */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

/** One sentence on where you stand right now. */
export function statusLine(actions: PromptActions): string {
  if (actions.engines.length === 0) return 'No answers yet. Run the prompt to see where you stand.'
  const missing = actions.engines.filter(e => !e.mentioned).map(e => e.engineLabel)
  const rivals = actions.rivals.map(r => r.name)
  if (missing.length === 0) return 'Every engine names you in its latest answer.'
  const lead = `${joinNames(missing)} ${missing.length === 1 ? 'answers' : 'answer'} this without you.`
  return rivals.length
    ? `${lead} ${joinNames(rivals)} ${rivals.length === 1 ? 'is' : 'are'} named instead.`
    : lead
}
