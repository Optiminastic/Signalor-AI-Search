/** The AI readiness score on the Overview: the total of the ten GEO pillars. Pure: no React. */
import { GREEN, NEG, overviewColor, YELLOW } from '@/features/catalyst/constants'
import type { Kpi } from '@/hooks/useOverviewKpis'
import type { GeoPillars } from '@/lib/api/geo-pillars'

/** The AI readiness tile's place in the Overview's KPI strip (its accent colour). */
const READINESS_INDEX = 5

/** 0-100 score → traffic-light colour, like the other health meters. */
export function readinessColor(score: number): string {
  if (score >= 70) return GREEN
  if (score >= 40) return YELLOW
  return NEG
}

/** The same total as the GEO pillars card and the AI readiness page. Empty until it is measured. */
export function readinessKpi(
  geo: Pick<GeoPillars, 'value' | 'status'> | undefined,
  loading: boolean,
): Kpi {
  const score = geo?.value ?? null
  const state: Kpi['state'] = score === null ? 'empty' : 'ready'
  return {
    key: 'readiness',
    label: 'AI readiness',
    help: 'How ready your brand is for AI responses, scored 0 to 100. It is the total of your 10 GEO pillars from your latest analysis.',
    color: overviewColor(READINESS_INDEX),
    value: score,
    previous: null,
    detail: geo?.status === 'measuring' ? 'Measuring your site now' : undefined,
    unit: '',
    changeUnit: 'pts',
    comparedWith: 'previous analysis',
    state: loading ? 'loading' : state,
  }
}

/** The KPI strip with AI readiness placed just before AI traffic (at the end when there is none). */
export function withReadiness<K extends { key: string }>(kpis: K[], readiness: K): K[] {
  const at = kpis.findIndex(k => k.key === 'traffic')
  if (at === -1) return [...kpis, readiness]
  return [...kpis.slice(0, at), readiness, ...kpis.slice(at)]
}
