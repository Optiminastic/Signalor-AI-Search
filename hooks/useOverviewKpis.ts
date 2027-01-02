'use client'

import { useQuery } from '@tanstack/react-query'

import { overviewColor } from '@/features/catalyst/constants'
import { useActiveProject } from '@/hooks/useActiveProject'
import { getOverviewKpis, type OverviewKpis, type VisibilityLeader } from '@/lib/api/kpis'

/** ready: show the value · loading · empty: no data yet · connect: needs Google Analytics. */
export type KpiState = 'ready' | 'loading' | 'empty' | 'connect'

export interface Kpi {
  key: 'visibility' | 'sov' | 'citations' | 'sentiment' | 'traffic' | 'readiness'
  label: string
  /** What the number means (the info tooltip). */
  help: string
  /** Accent bar colour. */
  color: string
  value: number | null
  /** The same number last time; null hides both changes. */
  previous: number | null
  /** '%' for rates, '' for counts (visits) and 0-100 scores. */
  unit: '%' | ''
  /** How the absolute change reads: "3.2 pts" or "120 visits". */
  changeUnit: 'pts' | 'visits'
  /** What "last time" means for this number. */
  comparedWith: string
  state: KpiState
  /** A plain-words line under the label, e.g. "12 of 15 responses mentioned you". */
  detail?: string
}

export type KpiData = Pick<Kpi, 'value' | 'previous' | 'state' | 'detail'>

const VS_PERIOD = 'vs previous period (same prompts)'

function data(value: number | null, previous: number | null, loading: boolean): KpiData {
  if (loading) return { value: null, previous: null, state: 'loading' }
  return {
    value,
    previous: value === null ? null : previous,
    state: value === null ? 'empty' : 'ready',
  }
}

type KpiCopy = Omit<Kpi, keyof KpiData | 'color'>

const COPY: KpiCopy[] = [
  {
    key: 'visibility',
    label: 'AI visibility',
    help: 'Share of tracked AI responses this period that mention your brand (including aliases). One prompt checked on one AI engine counts as one response.',
    unit: '%',
    changeUnit: 'pts',
    comparedWith: VS_PERIOD,
  },
  {
    key: 'sov',
    label: 'Share of voice',
    help: 'Your share of all brand mentions across tracked AI responses this period. You and your tracked competitors total 100%, matching your row in the Competitors leaderboard. Cite-only responses do not count.',
    unit: '%',
    changeUnit: 'pts',
    comparedWith: VS_PERIOD,
  },
  {
    key: 'citations',
    label: 'Citation share',
    help: 'Links to your domain as a share of all sources cited across tracked AI responses this period.',
    unit: '%',
    changeUnit: 'pts',
    comparedWith: VS_PERIOD,
  },
  {
    key: 'sentiment',
    label: 'AI Sentiment',
    help: 'How positively AI describes your brand across responses that mention it this period, scored -100 to 100 (positive = 100, neutral = 50, not identified = 0, negative = -100).',
    unit: '',
    changeUnit: 'pts',
    comparedWith: VS_PERIOD,
  },
  {
    key: 'traffic',
    label: 'AI traffic',
    help: 'Sessions referred from ChatGPT, Perplexity, Gemini, Claude and Copilot, tracked via Google Analytics.',
    unit: '',
    changeUnit: 'visits',
    comparedWith: 'Google Analytics',
  },
]

/** The five KPIs from their values, in order, with their labels, explanations and colours. */
export function buildKpis(values: KpiData[]): Kpi[] {
  return COPY.map((copy, i) => ({
    ...copy,
    color: overviewColor(i),
    ...(values[i] ?? { value: null, previous: null, state: 'empty' as const }),
  }))
}

/** "12 of 15 responses mentioned you, 12 with a citation", or nothing before any answer. */
export function answersDetail(answers: OverviewKpis['answers']): string | undefined {
  if (!answers?.current || answers.naming === undefined) return undefined
  const base = `${answers.naming} of ${answers.current} responses mentioned you`
  return answers.naming_cited === undefined
    ? base
    : `${base}, ${answers.naming_cited} with a citation`
}

export function toValues(k: OverviewKpis | undefined, loading: boolean): KpiData[] {
  const metric = (m: OverviewKpis['ai_visibility'] | undefined): KpiData =>
    data(m?.value ?? null, m?.previous ?? null, loading)
  const traffic: KpiData =
    k?.ai_traffic.state === 'connect'
      ? { value: null, previous: null, state: 'connect' }
      : data(k?.ai_traffic.value ?? null, null, loading)
  return [
    { ...metric(k?.ai_visibility), detail: loading ? undefined : answersDetail(k?.answers) },
    // Same number as your row in the Leaderboard (older backends only sent share_of_voice).
    metric(k?.competitive_share_of_voice ?? k?.share_of_voice),
    metric(k?.citation_share),
    metric(k?.sentiment),
    traffic,
  ]
}

/** The default window every tab shares, so they all read one cached answer set. */
export const KPI_DAYS = 30

interface OverviewKpisResult {
  kpis: Kpi[]
  /** The brand and its competitors by AI visibility over the same answers. */
  leaderboard: VisibilityLeader[]
  isLoading: boolean
}

/**
 * The five Overview numbers for the active brand over the last `days`, from one
 * backend call: the live prompt-tracking data, each compared with the same prompts
 * over the previous period of equal length. The single source of the brand's AI
 * visibility: the Overview, Competitors and Trends all read it from here.
 */
export function useOverviewKpis(days = KPI_DAYS): OverviewKpisResult {
  const { slug } = useActiveProject()
  const query = useQuery({
    queryKey: ['catalyst', 'overview-kpis', slug ?? '', days],
    enabled: Boolean(slug),
    queryFn: () => getOverviewKpis(slug as string, days),
  })
  return {
    kpis: buildKpis(toValues(query.data, query.isLoading)),
    leaderboard: query.data?.leaderboard ?? [],
    isLoading: query.isLoading,
  }
}
