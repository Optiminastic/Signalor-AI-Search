import type { Kpi } from '@/hooks/useOverviewKpis'

export interface KpiSource {
  /**
   * The dashboard sub-path, e.g. "visibility?tab=competitors", "#id" on the Overview, or an
   * absolute path where `{slug}` is the brand (e.g. its Settings page).
   */
  path: string
  /** Where the link goes, in plain words (link title and screen-reader name). */
  label: string
  /** The short link text shown on the tile; it shares the top row with the tile's label, so keep it brief. */
  cta: string
}

/** The page that shows the data each headline number is counted from. */
const SOURCES: Record<Kpi['key'], KpiSource> = {
  visibility: {
    path: 'visibility?tab=prompts',
    label: 'See the responses for each prompt',
    cta: 'Responses',
  },
  // The Competitors leaderboard on the same page lists you and each competitor by share of voice.
  sov: {
    path: '#overview-leaderboard',
    label: 'See share of voice by brand in the Competitors leaderboard',
    cta: 'Leaderboard',
  },
  citations: {
    path: 'visibility?tab=visibility&view=cited-urls',
    label: 'See the pages AI cites',
    cta: 'Cited pages',
  },
  sentiment: {
    path: 'visibility?tab=prompts',
    label: 'See AI sentiment for each prompt',
    cta: 'Prompts',
  },
  readiness: {
    path: 'visibility?tab=website&view=crawlers',
    label: 'See the AI readiness checks',
    cta: 'Checks',
  },
  traffic: {
    path: '/settings/brands/{slug}/analytics',
    label: 'See AI traffic in Analytics',
    cta: 'Analytics',
  },
}

export function kpiSource(key: Kpi['key']): KpiSource {
  return SOURCES[key]
}
