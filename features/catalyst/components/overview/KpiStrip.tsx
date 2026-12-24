'use client'

import { KpiTile } from '@/features/catalyst/components/overview/KpiTile'
import { kpiSource } from '@/features/catalyst/kpi-source'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { Kpi } from '@/hooks/useOverviewKpis'

/**
 * The six headline numbers in one card, divided by hairlines (the 1px gap shows the
 * border colour between tiles). One, two, three or six across: more only once every
 * tile is wide enough for its footer link on one line, so the footers stay level.
 */
export function KpiStrip({ kpis }: { kpis: Kpi[] }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <section
      aria-label="Key numbers"
      className="grid gap-px overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-border)] sm:grid-cols-2 xl:grid-cols-3 min-[110rem]:grid-cols-6"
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
