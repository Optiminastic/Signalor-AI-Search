import { readinessKpi, withReadiness } from '@/features/catalyst/ai-readiness'
import { overviewColor } from '@/features/catalyst/constants'
import { DEMO_SENTIMENT } from '@/features/catalyst/overview-demo-sections'
import type { EngineEntry } from '@/features/catalyst/overview-engines'
import type { SiteErrors } from '@/features/catalyst/overview-errors'
import type { LeaderEntry } from '@/features/catalyst/overview-metrics'
import type { PromptPerformance } from '@/features/catalyst/overview-prompts'
import { MAIN_PILLARS } from '@/features/catalyst/pillar-groups'
import type { TrackedPrompt as TrackedPromptRow } from '@/features/catalyst/prompt-tracker-data'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'
import type { PromptsView, SentimentView } from '@/hooks/useOverviewData'
import { buildKpis, type Kpi } from '@/hooks/useOverviewKpis'
import type { SiteErrorsState } from '@/hooks/useSiteErrors'

import { BRAND_TRENDS, TRACKED_PROMPTS } from '../showcase-data'

/**
 * Example numbers for the fictional brand Northwind, in the shapes the real
 * dashboard cards take. Every competitor is made up too: never a real company.
 */
export const SAMPLE_USER = { name: 'Maya Chen', email: 'maya@northwind.com', initials: 'MC' }

export function sampleKpis(): Kpi[] {
  const measured = buildKpis([
    { value: 62, previous: 54, state: 'ready' },
    { value: 31, previous: 26.1, state: 'ready' },
    { value: 18, previous: 16.2, state: 'ready' },
    { value: 74, previous: 69, state: 'ready' },
    { value: 1284, previous: 1093, state: 'ready' },
  ])
  return withReadiness(measured, { ...readinessKpi(undefined, false), value: 68, state: 'ready' })
}

const SAMPLE_ENGINES: EngineEntry[] = [
  { engine: 'perplexity', value: 71.4, previous: 66.9, rank: 1, of: 6 },
  { engine: 'chatgpt', value: 66.8, previous: 60.1, rank: 2, of: 6 },
  { engine: 'claude', value: 61.5, previous: 55.0, rank: 2, of: 6 },
  { engine: 'gemini', value: 58.2, previous: 58.8, rank: 2, of: 6 },
  { engine: 'copilot', value: 49.1, previous: 49.1, rank: 3, of: 6 },
]

function sampleLeaders(): LeaderEntry[] {
  return BRAND_TRENDS.map((trend, index) => {
    const value = trend.points.at(-1) ?? 0
    return {
      key: trend.brand.toLowerCase(),
      name: trend.brand,
      domain: '',
      isBrand: trend.ours === true,
      value,
      previous: value - trend.change,
      color: overviewColor(index),
    }
  })
}

/** Only the leaderboard and the engine card read this, so the chart series stay empty. */
export function sampleTrend(): CompetitorTrend {
  return {
    series: [],
    labels: [],
    yMax: 100,
    leaders: sampleLeaders(),
    engines: SAMPLE_ENGINES,
    analyses: 12,
    totalAnalyses: 12,
    isLoading: false,
    isError: false,
  }
}

const READY = { isLoading: false, isError: false }
const SENTIMENT_SCORE = 74
const SENTIMENT_BEFORE = 69

export interface SamplePillar {
  key: string
  label: string
  value: number
}

const PILLAR_SCORES = [72, 41, 80, 55, 68, 62]

/** A score for each of the dashboard's own pillars. */
export const SAMPLE_PILLARS: SamplePillar[] = MAIN_PILLARS.map(({ key, label }, index) => ({
  key,
  label,
  value: PILLAR_SCORES[index] ?? 0,
}))

const SAMPLE_ERRORS: SiteErrors = {
  critical: 2,
  warning: 18,
  notice: 27,
  top: [
    { severity: 'critical', text: 'Some pages show a "page not found" error' },
    {
      severity: 'critical',
      text: 'Your pages don’t describe your business in a way machines can read',
    },
    { severity: 'warning', text: 'Some links on your site go to pages that don’t work' },
    { severity: 'warning', text: 'Some pages have very little text' },
  ],
  brokenLinks: 2,
  redirects: 0,
  security: 1,
  pagesCrawled: 100,
}

export const SAMPLE_SITE_ERRORS: SiteErrorsState = { errors: SAMPLE_ERRORS, ...READY }

export const SAMPLE_SENTIMENT: SentimentView = {
  breakdown: DEMO_SENTIMENT,
  score: SENTIMENT_SCORE,
  previous: SENTIMENT_BEFORE,
  ...READY,
}

/** The showcase's engine names, as the dashboard keys them. */
const ENGINE_KEYS: Record<string, string> = {
  chatgpt: 'ChatGPT',
  perplexity: 'Perplexity',
  gemini: 'Gemini',
  claude: 'Claude',
  copilot: 'Copilot',
}

function samplePrompts(): PromptPerformance {
  const engines = Object.keys(ENGINE_KEYS)
  const prompts = TRACKED_PROMPTS.map((tracked, index) => {
    const hits = engines.map(key =>
      tracked.namedBy.includes(ENGINE_KEYS[key] ?? '') ? ('named' as const) : ('missed' as const),
    )
    const named = hits.filter(hit => hit === 'named').length
    return {
      id: index + 1,
      prompt: tracked.question,
      visibility: Math.round((named / engines.length) * 100),
      avgPosition: named ? 1.4 + index * 0.4 : null,
      hits,
    }
  })
  return { engines, prompts, named: prompts.filter(row => row.visibility > 0).length }
}

export const SAMPLE_PROMPTS: PromptsView = { data: samplePrompts(), ...READY }

/** What the dashboard records beyond the question: who is asking, demand and tone. */
const PROMPT_DETAILS: readonly [intent: string, type: string, volume: number, tone: string][] = [
  ['transactional', 'organic', 2400, 'positive'],
  ['informational', 'organic', 1300, 'positive'],
  ['transactional', 'organic', 880, 'neutral'],
  ['informational', 'organic', 1900, 'positive'],
  ['transactional', 'organic', 720, 'neutral'],
  ['transactional', 'competitive', 590, 'neutral'],
]
const ENGINES_ASKED = 6
const NO_FACTORS = { authority: 0, contentQuality: 0, structural: 0, semantic: 0, thirdParty: 0 }

/** The showcase's prompts in the Prompt Tracker's own shape, so its real table can draw them. */
export const SAMPLE_TRACKED: TrackedPromptRow[] = TRACKED_PROMPTS.map((tracked, index) => {
  const [intent = '', promptType = '', volume = 0, sentiment = ''] = PROMPT_DETAILS[index] ?? []
  const mentions = tracked.namedBy.length
  return {
    id: index + 1,
    prompt: tracked.question,
    isCustom: false,
    intent,
    promptType,
    score: 0,
    visibility: Math.round((mentions / ENGINES_ASKED) * 100),
    avgPosition: null,
    cited: false,
    mentions,
    runs: ENGINES_ASKED,
    // Well past the learning phase, so the score shows as settled.
    answers: 120,
    volume,
    sentiment,
    createdAt: `2026-11-${String(index * 3 + 2).padStart(2, '0')}T12:00:00Z`,
    factors: NO_FACTORS,
    results: [],
  }
})
