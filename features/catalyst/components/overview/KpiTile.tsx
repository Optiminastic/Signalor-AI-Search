import Link from 'next/link'

import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { percentChange } from '@/features/catalyst/overview-metrics'
import type { Kpi } from '@/hooks/useOverviewKpis'
import { ArrowDown, ArrowRight, ArrowUp } from '@/lib/icons'

interface KpiTileProps {
  kpi: Kpi
  /** Where "Connect Google Analytics" goes, for the AI traffic tile. */
  integrationsHref: string
  /** The page the number is counted from: the footer link and the number both go there. */
  source?: { href: string; label: string; cta: string }
}

const COUNT = new Intl.NumberFormat()
/** Text colours that pass contrast on white and on the dark card. */
const UP = 'text-[#15803d] dark:text-[#4ade80]'
const DOWN = 'text-[#c13b2f] dark:text-[#f87171]'

interface FormatOptions {
  /** Keep one decimal at any size: 27.9 stays "27.9" instead of "28". */
  decimal?: boolean
}

/** 38 → "38", 4.25 → "4.3", 1234 visits → "1,234"; with `decimal`, 27.9 → "27.9". */
export function formatKpi(
  value: number,
  unit: Kpi['unit'],
  { decimal }: FormatOptions = {},
): string {
  if (unit === '') return COUNT.format(Math.round(value))
  if (decimal || value < 10) return value.toFixed(1).replace(/\.0$/, '')
  return String(Math.round(value))
}

/** Share of voice is shown to one decimal, as it is on the leaderboard beside it. */
const DECIMAL_KPIS: ReadonlySet<Kpi['key']> = new Set(['sov'])

/** The absolute change, e.g. "3.2 pts" or "120 visits" (no sign). */
export function formatChange(diff: number, changeUnit: Kpi['changeUnit']): string {
  const size = Math.abs(diff)
  return changeUnit === 'visits'
    ? `${COUNT.format(Math.round(size))} visits`
    : `${Math.round(size * 10) / 10} pts`
}

function Value({ kpi, integrationsHref }: KpiTileProps): JSX.Element {
  if (kpi.state === 'loading') {
    return (
      <span className="block h-7 w-20 animate-pulse rounded-md bg-[var(--cat-hover)] motion-reduce:animate-none" />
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
  if (kpi.value === null)
    return <span className="text-[13px] text-[var(--cat-ink-3)]">No data yet</span>
  return (
    <span className="text-[24px] leading-none font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
      {formatKpi(kpi.value, kpi.unit, { decimal: DECIMAL_KPIS.has(kpi.key) })}
      {kpi.unit}
    </span>
  )
}

/** The number, as a link to the page it is counted from once there is a value. */
function SourcedValue(props: KpiTileProps): JSX.Element {
  const { kpi, source } = props
  if (!source || kpi.state !== 'ready') return <Value {...props} />
  return (
    // The footer link is the one keyboard and screen-reader stop; the number is a mouse shortcut.
    <Link
      href={source.href}
      tabIndex={-1}
      aria-hidden="true"
      className="rounded-sm decoration-[var(--cat-ink-3)] underline-offset-4 hover:underline"
    >
      <Value {...props} />
    </Link>
  )
}

function Relative({ kpi }: { kpi: Kpi }): JSX.Element | null {
  const pct = percentChange(kpi.value, kpi.previous)
  if (pct === null || pct === 0) return null
  return (
    <span className={`text-[13px] font-semibold tabular-nums ${pct > 0 ? UP : DOWN}`}>
      {pct > 0 ? '+' : '-'}
      {Math.abs(pct)}%
    </span>
  )
}

function Change({ kpi }: { kpi: Kpi }): JSX.Element {
  const muted = 'text-[12.5px] text-[var(--cat-ink-3)]'
  if (kpi.state === 'connect') return <span className={muted}>Needs Google Analytics</span>
  if (kpi.value === null || kpi.previous === null)
    return <span className={muted}>No earlier data</span>
  const diff = kpi.value - kpi.previous
  if (Math.abs(diff) < 0.05) return <span className={muted}>No change {kpi.comparedWith}</span>
  const Icon = diff > 0 ? ArrowUp : ArrowDown
  return (
    <span className="flex max-w-full items-center gap-1.5 text-[12.5px] whitespace-nowrap">
      <span
        className={`grid size-4 shrink-0 place-items-center rounded-[4px] bg-current/10 ${diff > 0 ? UP : DOWN}`}
      >
        <Icon size={11} strokeWidth={2.6} />
      </span>
      <span className="font-semibold text-[var(--cat-ink)] tabular-nums">
        {formatChange(diff, kpi.changeUnit)}
      </span>
      <span className="truncate text-[var(--cat-ink-3)]" title={kpi.comparedWith}>
        {kpi.comparedWith}
      </span>
    </span>
  )
}

/** The visible way to the page the number is counted from, even when there is no number yet. */
function SourceLink({
  kpi,
  source,
}: {
  kpi: Kpi
  source: NonNullable<KpiTileProps['source']>
}): JSX.Element {
  return (
    <Link
      href={source.href}
      title={source.label}
      aria-label={`${kpi.label}: ${source.label}`}
      className="text-primary-ink inline-flex shrink-0 items-center gap-1 rounded-sm text-[12.5px] font-medium whitespace-nowrap hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {source.cta}
      <ArrowRight size={12} strokeWidth={2.4} aria-hidden />
    </Link>
  )
}

/**
 * The change since the last analysis, then the link to the details on its own line. Always two
 * lines: side by side, only the longest link wrapped, and that tile's footer sat out of line.
 */
function Footer({ kpi, source }: Pick<KpiTileProps, 'kpi' | 'source'>): JSX.Element {
  // Loading has nothing to explain yet; the traffic tile already carries its own Connect link.
  const showLink = source && kpi.state !== 'loading' && kpi.state !== 'connect'
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-1">
      <Change kpi={kpi} />
      {showLink && <SourceLink kpi={kpi} source={source} />}
    </div>
  )
}

/** One headline number: accent bar, label and info tip; value with % change; the absolute change below. */
export function KpiTile({ kpi, integrationsHref, source }: KpiTileProps): JSX.Element {
  return (
    <div className="flex h-full flex-col bg-[var(--cat-card)]">
      <div className="flex flex-col gap-3 px-4 pt-4 pb-3.5">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className="h-3.5 w-[3px] rounded-full"
            style={{ backgroundColor: kpi.color }}
          />
          <span className="text-[13px] font-medium text-[var(--cat-ink-2)]">{kpi.label}</span>
          <InfoTip text={kpi.help} />
        </div>
        <div className="flex min-h-7 items-baseline gap-2">
          <SourcedValue kpi={kpi} integrationsHref={integrationsHref} source={source} />
          <Relative kpi={kpi} />
        </div>
        {kpi.detail && (
          <p className="-mt-1.5 text-[12.5px] leading-snug text-[var(--cat-ink-3)]">{kpi.detail}</p>
        )}
      </div>
      <div className="mt-auto flex min-h-[64px] items-start border-t border-[var(--cat-border)] px-4 py-2.5">
        <Footer kpi={kpi} source={source} />
      </div>
    </div>
  )
}
