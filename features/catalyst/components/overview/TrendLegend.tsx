import type { PlayerSeries } from '@/features/catalyst/overview-metrics'

/** A compact key for the chart: one swatch and name per brand, yours marked. */
export function TrendLegend({ series }: { series: PlayerSeries[] }): JSX.Element {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {series.map(s => (
        <li key={s.key} className="flex items-center gap-1.5 text-[12px] text-[var(--cat-ink-2)]">
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-[3px]"
            style={{ backgroundColor: s.color }}
          />
          {s.label}
          {s.isBrand && <span className="text-[var(--cat-ink-3)]">(you)</span>}
        </li>
      ))}
    </ul>
  )
}
