/** The three key numbers of the phone dashboard. Pure: no React. */
import type { Kpi } from '@/hooks/useOverviewKpis'

const SHOWN: Kpi['key'][] = ['visibility', 'citations', 'readiness']

/** AI visibility, Citation share and AI readiness, in that order. */
export function phoneKpis(kpis: Kpi[]): Kpi[] {
  return SHOWN.map(key => kpis.find(k => k.key === key)).filter(k => k !== undefined)
}

/** The line under the number: the counts behind it, or what it is a share of. */
export function phoneKpiNote(kpi: Kpi): string {
  if (kpi.value === null) return 'Appears after your next analysis'
  if (kpi.key === 'readiness') return 'out of 100'
  const counts = kpi.key === 'visibility' && kpi.detail?.match(/^(\d+) of (\d+)/)
  if (counts) return `${counts[1]} of ${counts[2]} answers name you`
  return kpi.key === 'citations'
    ? 'of the links AI gives go to your site'
    : 'of AI answers name you'
}
