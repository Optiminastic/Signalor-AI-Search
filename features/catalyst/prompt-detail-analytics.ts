import type { PromptEngineResult, TrackedPrompt } from './prompt-tracker-data'

// Everything a prompt's detail sheet charts is derived here, client-side.
//
// There is no per-prompt history endpoint — but `results[]` is append-only on
// the backend and arrives in chronological order with a `checked_at` per row,
// so every run the prompt has ever had is already on the wire. These helpers
// bucket that array into runs and totals.
// All are pure so a date filter can recompute them over a subset.

/** One check of the prompt across engines — a single recheck cycle. */
export interface PromptRun {
  /** ISO timestamp of the earliest result in the cycle. */
  at: string
  results: PromptEngineResult[]
  /** Share of the cycle's engines that mentioned the brand, 0-100. */
  visibility: number
  /** Engines in the cycle that cited the brand's own domain. */
  citedCount: number
}

const RUN_GAP_MS = 10 * 60 * 1000

function time(iso: string): number {
  return iso ? new Date(iso).getTime() : 0
}

function pct(part: number, total: number): number {
  return total === 0 ? 0 : Math.round((part / total) * 100)
}

/**
 * Group results into recheck cycles. Every engine is checked in one burst, so
 * results within 10 minutes of each other belong to the same run.
 */
export function buildRuns(results: PromptEngineResult[]): PromptRun[] {
  const dated = results
    .filter(r => r.checkedAt)
    .sort((a, b) => time(a.checkedAt) - time(b.checkedAt))
  const runs: PromptRun[] = []
  let bucket: PromptEngineResult[] = []

  for (const result of dated) {
    const last = bucket.at(-1)
    if (last && time(result.checkedAt) - time(last.checkedAt) > RUN_GAP_MS) {
      runs.push(toRun(bucket))
      bucket = []
    }
    bucket.push(result)
  }
  if (bucket.length > 0) runs.push(toRun(bucket))
  return runs
}

function toRun(results: PromptEngineResult[]): PromptRun {
  return {
    at: results[0]?.checkedAt ?? '',
    results,
    visibility: pct(results.filter(r => r.mentioned).length, results.length),
    citedCount: results.filter(r => r.brandCited).length,
  }
}

/** Prompt-level totals recomputed over a (possibly date-filtered) subset. */
export interface PromptTotals {
  runs: number
  visibility: number
  mentions: number
  citedRuns: number
  avgPosition: number | null
}

export function buildTotals(runs: PromptRun[], results: PromptEngineResult[]): PromptTotals {
  const ranked = results.filter(r => r.position !== null && r.position > 0)
  return {
    runs: runs.length,
    visibility: pct(results.filter(r => r.mentioned).length, results.length),
    mentions: results.filter(r => r.mentioned).length,
    citedRuns: runs.filter(r => r.citedCount > 0).length,
    avgPosition: ranked.length
      ? Math.round((ranked.reduce((a, r) => a + (r.position ?? 0), 0) / ranked.length) * 10) / 10
      : null,
  }
}

/** Results kept by a predicate over their `checkedAt` — the date filter hook. */
export function filterResults(
  prompt: TrackedPrompt,
  keep: (timestamp: number) => boolean,
): PromptEngineResult[] {
  return prompt.results.filter(r => !r.checkedAt || keep(time(r.checkedAt)))
}

/** Named sites an engine leaned on for one answer, brand and rivals first. */
export interface MentionedSite {
  domain: string
  isBrand: boolean
  isCompetitor: boolean
}

/**
 * The brands visible in a single answer.
 *
 * Derived from the answer's own citations rather than from a text scan: the
 * backend flags each citation as the brand's or a competitor's, which is the
 * only per-answer brand signal that exists. An engine can name a company
 * without linking it, so this reads as "brands this answer sourced", and a
 * brand the model merely mentioned in passing will not appear.
 */
export function brandsInAnswer(result: PromptEngineResult): MentionedSite[] {
  const byDomain = new Map<string, MentionedSite>()
  for (const citation of result.citations) {
    if (!citation.domain || (!citation.isBrand && !citation.isCompetitor)) continue
    const existing = byDomain.get(citation.domain)
    if (existing) {
      existing.isBrand = existing.isBrand || citation.isBrand
      existing.isCompetitor = existing.isCompetitor || citation.isCompetitor
      continue
    }
    byDomain.set(citation.domain, {
      domain: citation.domain,
      isBrand: citation.isBrand,
      isCompetitor: citation.isCompetitor,
    })
  }
  return [...byDomain.values()].sort((a, b) => Number(b.isBrand) - Number(a.isBrand))
}

/** One brand or competitor domain and how often engines sourced it. */
export interface BrandStandingRow {
  domain: string
  isBrand: boolean
  /** Answers that cited this domain. */
  answers: number
  /** Share of all answers that cited this domain, 0-100. */
  citedPct: number
}

export interface BrandStanding {
  /** Answers considered. */
  answers: number
  /** Share of answers that mentioned the brand, 0-100. */
  mentionedPct: number
  /** Share of answers that cited the brand's own domain, 0-100. */
  citedPct: number
  /** The brand's slice of every brand-domain citation, 0-100. */
  shareOfVoice: number
  /** Brand and competitor domains, most-cited first. */
  rows: BrandStandingRow[]
}

/**
 * How the brand stacks up against competitors across a set of answers.
 *
 * Per-brand figures come from citations (see `brandsInAnswer`): a domain counts
 * once per answer however many of its pages were cited, so one chatty answer
 * cannot outweigh several short ones.
 */
export function buildBrandStanding(results: PromptEngineResult[]): BrandStanding {
  const total = results.length
  const counts = new Map<string, { isBrand: boolean; answers: number }>()
  for (const result of results) {
    for (const site of brandsInAnswer(result)) {
      const entry = counts.get(site.domain) ?? { isBrand: site.isBrand, answers: 0 }
      entry.isBrand = entry.isBrand || site.isBrand
      entry.answers += 1
      counts.set(site.domain, entry)
    }
  }
  const rows = [...counts.entries()]
    .map(([domain, { isBrand, answers }]) => ({
      domain,
      isBrand,
      answers,
      citedPct: pct(answers, total),
    }))
    .sort((a, b) => b.answers - a.answers || Number(b.isBrand) - Number(a.isBrand))
  const appearances = rows.reduce((sum, row) => sum + row.answers, 0)
  const own = rows.filter(row => row.isBrand).reduce((sum, row) => sum + row.answers, 0)
  return {
    answers: total,
    mentionedPct: pct(results.filter(r => r.mentioned).length, total),
    citedPct: pct(results.filter(r => r.brandCited).length, total),
    shareOfVoice: pct(own, appearances),
    rows,
  }
}
