import Link from 'next/link'

import { Delta } from '@/features/catalyst/components/Delta'
import type { Kpi } from '@/hooks/useOverviewKpis'

interface KpiTileProps {
  kpi: Kpi
  /** Where "Connect Google Analytics" goes, for the AI traffic tile. */
  integrationsHref: string
}

const COUNT = new Intl.NumberFormat()

/** 38 → "38", 4.25 → "4.3", 1234 sessions → "1,234". */
export function formatKpi(value: number, unit: Kpi['unit']): string {
  if (unit === '') return COUNT.format(Math.round(value))
  return value < 10 ? value.toFixed(1).replace(/\.0$/, '') : String(Math.round(value))
}

function Value({ kpi, integrationsHref }: KpiTileProps): JSX.Element {
  if (kpi.state === 'loading') {
    return (
      <span className="block h-[34px] w-20 animate-pulse rounded-md bg-[var(--cat-hover)] motion-reduce:animate-none" />
    )
  }
  if (kpi.state === 'connect') {
    return (
      <Link
        href={integrationsHref}
        className="text-primary-ink text-[13px] font-medium hover:underline"
      >
        Connect Google Analytics
      </Link>
    )
  }
  if (kpi.value === null) {
    return <span className="text-[13px] text-[var(--cat-ink-3)]">No data yet</span>
  }
  return (
    <p className="text-[34px] leading-none font-normal tracking-tight text-[var(--cat-ink)] tabular-nums">
      {formatKpi(kpi.value, kpi.unit)}
      {kpi.unit && <span className="ml-0.5 text-[20px] text-[var(--cat-ink-3)]">{kpi.unit}</span>}
    </p>
  )
}

function Change({ change }: { change: Kpi['change'] }): JSX.Element | null {
  if (!change) return null
  if (change.value === 0)
    return <span className="text-[12px] text-[var(--cat-ink-3)]">No change</span>
  const amount = `${Math.abs(change.value)}${change.unit === '%' ? '%' : ' pts'}`
  return <Delta positive={change.value > 0}>{amount}</Delta>
}

/** One number: a quiet label, a large light value, and its change since last time. */
export function KpiTile({ kpi, integrationsHref }: KpiTileProps): JSX.Element {
  const helpId = `kpi-help-${kpi.key}`
  return (
    <div className="flex min-h-[132px] flex-col gap-3 bg-[var(--cat-card)] px-5 py-5">
      <p
        className="text-[12.5px] text-[var(--cat-ink-2)]"
        title={kpi.help}
        aria-describedby={helpId}
      >
        {kpi.label}
        <span id={helpId} className="sr-only">
          {kpi.help}
        </span>
      </p>
      <div className="mt-auto flex flex-col gap-2">
        <Value kpi={kpi} integrationsHref={integrationsHref} />
        <div className="h-4">
          <Change change={kpi.change} />
        </div>
      </div>
    </div>
  )
}
