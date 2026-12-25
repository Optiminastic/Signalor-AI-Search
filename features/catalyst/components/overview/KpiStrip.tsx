'use client'

import { useParams } from 'next/navigation'

import { KpiTile } from '@/features/catalyst/components/overview/KpiTile'
import { kpiSource } from '@/features/catalyst/kpi-source'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { Kpi } from '@/hooks/useOverviewKpis'

/** Where a tile's source path points: an Overview anchor, a brand page, or an absolute path. */
function sourceHref(path: string, slug: string, brandPath: (sub?: string) => string): string {
  if (path.startsWith('#')) return path
  if (path.startsWith('/')) return path.replace('{slug}', slug)
  return brandPath(path)
}

/**
 * The six headline numbers in one card, divided by hairlines (the 1px gap shows the
 * border colour between tiles). One, two, three or six across: more only once every
 * tile is wide enough for its footer link on one line, so the footers stay level.
 */
export function KpiStrip({ kpis }: { kpis: Kpi[] }): JSX.Element {
  const brandPath = useBrandPath()
  const params = useParams()
  const slug = typeof params?.slug === 'string' ? params.slug : ''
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
                href: sourceHref(source.path, slug, brandPath),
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
