import type { Kpi } from '@/hooks/useOverviewKpis'

export interface KpiSource {
  /** The dashboard sub-path, e.g. "visibility?tab=competitors", or "#id" on the Overview. */
  path: string
  /** Where the link goes, in plain words (link title and screen-reader name). */
  label: string
  /** The short link text shown on the tile; it sits beside the change text, so keep it brief. */
  cta: string
}

/** The page that shows the data each headline number is counted from. */
const SOURCES: Record<Kpi['key'], KpiSource> = {
  visibility: {
    path: 'visibility?tab=prompts',
    label: 'See the answers for each prompt',
    cta: 'See answers',
  },
  // The Competitors leaderboard on the same page lists you and each competitor by share of voice.
  sov: {
    path: '#overview-leaderboard',
    label: 'See share of voice by brand in the Competitors leaderboard',
    cta: 'See competitors leaderboard',
  },
  citations: {
    path: 'visibility?tab=visibility&view=cited-urls',
    label: 'See the pages AI cites',
    cta: 'See cited pages',
  },
  sentiment: {
    path: 'visibility?tab=prompts',
    label: 'See sentiment for each prompt',
    cta: 'See prompts',
  },
  readiness: {
    path: 'visibility?tab=website&view=crawlers',
    label: 'See the AI readiness checks',
    cta: 'See checks',
  },
  traffic: {
    path: 'visibility?tab=brand&view=analytics',
    label: 'See AI traffic in Analytics',
    cta: 'See analytics',
  },
}

export function kpiSource(key: Kpi['key']): KpiSource {
  return SOURCES[key]
}
