/** The Overview before anything is known, and when all of it has arrived. Pure: no React. */
import { readinessKpi, withReadiness } from '@/features/catalyst/ai-readiness'
import type { OverviewContent } from '@/features/catalyst/components/overview/OverviewCards'
import { domainAnalysis } from '@/features/catalyst/domain-categories'
import { sentimentBreakdown } from '@/features/catalyst/overview-sentiment'
import { buildKpis, toValues } from '@/hooks/useOverviewKpis'

const LOADING = { isLoading: true, isError: false }

/** Every card loading: what the first visit shows until the brand is known. */
export const LOADING_OVERVIEW: OverviewContent = {
  slug: undefined,
  errors: { errors: null, ...LOADING },
  data: {
    kpis: withReadiness(buildKpis(toValues(undefined, true)), readinessKpi(undefined, true)),
    trend: {
      series: [],
      labels: [],
      yMax: 1,
      leaders: [],
      engines: [],
      analyses: 0,
      totalAnalyses: 0,
      ...LOADING,
    },
    prompts: { data: { engines: [], prompts: [], named: 0 }, ...LOADING },
    changes: { rows: [], hasPrevious: false, ...LOADING },
    sentiment: { breakdown: sentimentBreakdown([], []), score: null, previous: null, ...LOADING },
    domains: { data: domainAnalysis([]), ...LOADING },
    isDemo: false,
    layoutReady: false,
  },
}

/** True once no part of the Overview is still loading. */
export function overviewReady({ data, errors }: OverviewContent): boolean {
  const parts = [data.trend, data.prompts, data.changes, data.sentiment, data.domains, errors]
  return (
    data.layoutReady &&
    parts.every(part => !part.isLoading) &&
    data.kpis.every(kpi => kpi.state !== 'loading')
  )
}
