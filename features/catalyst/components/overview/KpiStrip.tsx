'use client'

import { KpiTile } from '@/features/catalyst/components/overview/KpiTile'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useOverviewKpis } from '@/hooks/useOverviewKpis'

/**
 * The five headline numbers in one card, divided by hairlines (the 1px gap shows
 * the border colour between tiles). Five across on desktop, two on tablets, one
 * on phones; the last tile spans the tablet row so no empty cell is left.
 */
export function KpiStrip(): JSX.Element {
  const { kpis } = useOverviewKpis()
  const brandPath = useBrandPath()
  return (
    <section
      aria-label="Key numbers"
      className="grid gap-px overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-border)] sm:grid-cols-2 lg:grid-cols-5"
    >
      {kpis.map(kpi => (
        <div key={kpi.key} className="sm:last:col-span-2 lg:last:col-span-1">
          <KpiTile kpi={kpi} integrationsHref={brandPath('integrations')} />
        </div>
      ))}
    </section>
  )
}
