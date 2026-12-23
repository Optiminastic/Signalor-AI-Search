'use client'

import { KpiTile } from '@/features/catalyst/components/overview/KpiTile'
import { kpiSource } from '@/features/catalyst/kpi-source'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { Kpi } from '@/hooks/useOverviewKpis'

/**
 * The five headline numbers in one card, divided by hairlines (the 1px gap shows
 * the border colour between tiles). Five across on desktop, two on tablets, one
 * on phones; the last tile spans the tablet row so no empty cell is left.
 */
export function KpiStrip({ kpis }: { kpis: Kpi[] }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <section
      aria-label="Key numbers"
      className="grid gap-px overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-border)] sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6"
    >
      {kpis.map(kpi => {
        const source = kpiSource(kpi.key)
        return (
          <div key={kpi.key}>
            <KpiTile
              kpi={kpi}
              integrationsHref={brandPath('integrations')}
              source={{
                href: source.path.startsWith('#') ? source.path : brandPath(source.path),
                label: source.label,
                cta: source.cta,
              }}
            />
          </div>
        )
      })}
    </section>
  )
}
