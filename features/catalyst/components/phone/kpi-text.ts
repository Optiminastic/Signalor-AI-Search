import { formatKpi } from '@/features/catalyst/components/overview/KpiTile'
import type { Kpi } from '@/hooks/useOverviewKpis'

/** "45%", "77", or a dash while there is no number. */
export function kpiText(kpi: Kpi): string {
  return kpi.value === null ? '-' : `${formatKpi(kpi.value, kpi.unit)}${kpi.unit}`
}
