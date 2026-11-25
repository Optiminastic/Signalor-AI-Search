import type { PlayerSeries } from '@/features/catalyst/overview-metrics'

/** Dot, name and latest value for each line; the brand is marked "You". */
export function TrendLegend({ series }: { series: PlayerSeries[] }): JSX.Element {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2">
      {series.map(s => (
        <li key={s.key} className="flex items-center gap-2 text-[12.5px]">
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: s.color }}
          />
          <span className="text-[var(--cat-ink-2)]">{s.label}</span>
          {s.isBrand && (
            <span className="rounded-sm bg-[var(--cat-hover)] px-1 text-[10px] font-semibold text-[var(--cat-ink-2)]">
              You
            </span>
          )}
          <span className="font-medium text-[var(--cat-ink)] tabular-nums">
            {s.points[s.points.length - 1] ?? 0}%
          </span>
        </li>
      ))}
    </ul>
  )
}
