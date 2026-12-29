/**
 * Sample data for the Overview's "Visibility by engine" and "Prompt performance"
 * cards, used only when NEXT_PUBLIC_OVERVIEW_DEMO is 'true' (design previews).
 */
import type { CitedDomain } from '@/features/catalyst/domain-categories'
import type { EngineEntry } from '@/features/catalyst/overview-engines'
import type { EngineHit, PromptPerformance } from '@/features/catalyst/overview-prompts'
import type { SentimentBreakdown, ToneSplit } from '@/features/catalyst/overview-sentiment'
import type { CitationStats } from '@/hooks/useCitations'

export const DEMO_ENGINES: EngineEntry[] = [
  { engine: 'perplexity', value: 31.4, previous: 27.9, rank: 1, of: 7 },
  { engine: 'chatgpt', value: 26.8, previous: 24.1, rank: 2, of: 7 },
  { engine: 'gemini', value: 19.2, previous: 19.8, rank: 2, of: 7 },
  { engine: 'claude', value: 16.5, previous: 13.0, rank: 3, of: 7 },
  { engine: 'copilot', value: 12.1, previous: 12.1, rank: 3, of: 7 },
]

const ENGINES = ['chatgpt', 'perplexity', 'gemini', 'claude', 'copilot']
const N: EngineHit = 'named'
const M: EngineHit = 'missed'

/** Prompt, visibility, average position, a hit per engine (in ENGINES order). */
const PROMPTS: [string, number, number | null, EngineHit[]][] = [
  ['best ai visibility tracking tool', 80, 1.6, [N, N, N, N, M]],
  ['how to get my brand mentioned by chatgpt', 60, 2.1, [N, N, M, N, M]],
  ['generative engine optimization software', 60, 2.4, [N, N, N, M, M]],
  ['track brand mentions in ai answers', 40, 2.8, [M, N, N, M, M]],
  ['alternatives to profound for geo', 40, 3.5, [N, N, M, M, M]],
  ['ai search ranking tool for agencies', 20, 4.0, [M, N, M, M, M]],
  ['how do llms pick which brands to recommend', 0, null, [M, M, M, M, M]],
  ['seo tools that monitor perplexity', 0, null, [M, M, M, M, M]],
  ['best tools to measure share of voice in ai search', 60, 2.2, [N, N, M, N, M]],
  ['how to appear in google ai overviews', 40, 3.1, [M, N, N, M, M]],
  ['llm brand monitoring platform', 80, 1.4, [N, N, N, M, N]],
  ['geo vs seo which matters more', 20, 3.8, [M, N, M, M, M]],
  ['ai visibility audit for ecommerce', 40, 2.9, [N, M, M, N, M]],
  ['which ai tools recommend saas products', 20, 4.2, [M, M, N, M, M]],
  ['get cited by perplexity answers', 60, 2.0, [N, N, M, M, N]],
  ['monitor competitors in chatgpt answers', 40, 2.6, [N, N, M, M, M]],
]

export const DEMO_PROMPTS: PromptPerformance = {
  engines: ENGINES,
  prompts: PROMPTS.map(([prompt, visibility, avgPosition, hits], i) => ({
    id: i + 1,
    prompt,
    visibility,
    avgPosition,
    hits,
  })).sort((a, b) => b.visibility - a.visibility || (a.avgPosition ?? 99) - (b.avgPosition ?? 99)),
  named: PROMPTS.filter(([, , , hits]) => hits.includes(N)).length,
}

/** Sample citations: a few big third-party sites, two competitors and your own site. */
const CITED: [string, number, boolean, boolean][] = [
  ['reddit.com', 74, false, false],
  ['g2.com', 51, false, false],
  ['signalor.ai', 40, true, false],
  ['tryprofound.com', 33, false, true],
  ['youtube.com', 29, false, false],
  ['capterra.com', 22, false, false],
  ['otterly.ai', 19, false, true],
  ['medium.com', 17, false, false],
]
const CITED_TOTAL = 412

export const DEMO_CITATIONS: CitationStats = {
  total: CITED_TOTAL,
  brand: 40,
  competitor: 52,
  other: CITED_TOTAL - 40 - 52,
  brandPct: Math.round((40 / CITED_TOTAL) * 100),
  domains: CITED.map(([domain, total, isBrand, isCompetitor]) => ({
    domain,
    total,
    isBrand,
    isCompetitor,
    url: `https://${domain}`,
  })),
}

/** Sample citations for the analysis before, so the changes table has movement to show. */
const CITED_BEFORE: [string, number][] = [
  ['reddit.com', 61],
  ['g2.com', 58],
  ['signalor.ai', 24],
  ['tryprofound.com', 35],
  ['youtube.com', 27],
  ['otterly.ai', 26],
  ['producthunt.com', 14],
]
const CITED_BEFORE_TOTAL = 380

export const DEMO_PREVIOUS_CITATIONS: CitationStats = {
  total: CITED_BEFORE_TOTAL,
  brand: 24,
  competitor: 61,
  other: CITED_BEFORE_TOTAL - 24 - 61,
  brandPct: Math.round((24 / CITED_BEFORE_TOTAL) * 100),
  domains: CITED_BEFORE.map(([domain, total]) => ({
    domain,
    total,
    isBrand: domain === 'signalor.ai',
    isCompetitor: domain === 'tryprofound.com' || domain === 'otterly.ai',
    url: `https://${domain}`,
  })),
}

/** Counts in the card's order: not identified, neutral, negative, positive. */
const tone = (...counts: [number, number, number, number]): ToneSplit => {
  const [notIdentified, neutral, negative, positive] = counts
  const total = notIdentified + neutral + negative + positive
  return { notIdentified, neutral, negative, positive, total }
}

/** Sample tone of the answers that name you, overall and per engine (engine card order). */
export const DEMO_SENTIMENT: SentimentBreakdown = {
  overall: tone(3, 10, 4, 31),
  byEngine: [
    { engine: 'perplexity', split: tone(0, 3, 0, 9) },
    { engine: 'chatgpt', split: tone(1, 1, 1, 7) },
    { engine: 'gemini', split: tone(1, 2, 1, 6) },
    { engine: 'claude', split: tone(0, 2, 0, 6) },
    { engine: 'copilot', split: tone(1, 2, 2, 3) },
  ],
}

/** Sample cited domains with their source type (one still being classified). */
export const DEMO_DOMAINS: CitedDomain[] = [
  { domain: 'g2.com', citations: 18, category: 'reviews' },
  { domain: 'signalor.ai', citations: 12, category: 'brand' },
  { domain: 'capterra.com', citations: 11, category: 'reviews' },
  { domain: 'tryprofound.com', citations: 9, category: 'competitors' },
  { domain: 'reddit.com', citations: 16, category: 'forums' },
  { domain: 'youtube.com', citations: 10, category: 'video' },
  { domain: 'linkedin.com', citations: 9, category: 'social' },
  { domain: 'wikipedia.org', citations: 14, category: 'institutional' },
  { domain: 'techcrunch.com', citations: 12, category: 'news' },
  { domain: 'forbes.com', citations: 8, category: 'news' },
  { domain: 'medium.com', citations: 8, category: 'blogs' },
  { domain: 'neilpatel.com', citations: 7, category: 'blogs' },
  { domain: 'coursera.org', citations: 7, category: 'institutional' },
  { domain: 'mit.edu', citations: 5, category: 'institutional' },
  { domain: 'agfundernews.com', citations: 3, category: 'news' },
  { domain: 'newtool.io', citations: 4, category: null },
]
