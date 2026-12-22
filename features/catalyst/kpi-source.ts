import type { Kpi } from '@/hooks/useOverviewKpis'

export interface KpiSource {
  /** The dashboard sub-path, e.g. "visibility?tab=competitors", or "#id" on the Overview. */
  path: string
  /** Where the link goes, in plain words (link title). */
  label: string
}

/** The page that shows the data each headline number is counted from. */
const SOURCES: Record<Kpi['key'], KpiSource> = {
  visibility: { path: 'visibility?tab=prompts', label: 'See the answers for each prompt' },
  // The Leaderboard on the same page lists you and each competitor by share of voice.
  sov: { path: '#overview-leaderboard', label: 'See share of voice by brand in the Leaderboard' },
  citations: {
    path: 'visibility?tab=visibility&view=cited-urls',
    label: 'See the pages AI cites',
  },
  sentiment: { path: 'visibility?tab=prompts', label: 'See sentiment for each prompt' },
  readiness: {
    path: 'visibility?tab=website&view=crawlers',
    label: 'See the AI readiness checks',
  },
  traffic: { path: 'visibility?tab=brand&view=analytics', label: 'See AI traffic in Analytics' },
}

export function kpiSource(key: Kpi['key']): KpiSource {
  return SOURCES[key]
}
