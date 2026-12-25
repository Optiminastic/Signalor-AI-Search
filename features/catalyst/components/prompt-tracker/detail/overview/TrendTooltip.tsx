import type { ChartSeries } from '@/features/catalyst/components/prompt-tracker/detail/overview/BrandTrendChart'
import { longDate } from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import type { TrendPoint } from '@/features/catalyst/prompt-trend'

const WIDTH = 230
const OFFSET = 16

interface TrendTooltipProps {
  point: TrendPoint
  index: number
  series: ChartSeries[]
  /** Hovered x and the chart's width, px: the card flips left near the right edge. */
  at: { x: number; width: number }
}

/** The hovered day: every charted brand's number that day, largest first. */
export function TrendTooltip({ point, index, series, at }: TrendTooltipProps): JSX.Element {
  const rows = [...series].sort((a, b) => (b.values[index] ?? 0) - (a.values[index] ?? 0))
  const flip = at.x + OFFSET + WIDTH > at.width
  const left = flip ? at.x - OFFSET - WIDTH : at.x + OFFSET
  const answers = point.answers.length
  return (
    <div
      role="status"
      className="pointer-events-none absolute top-0 z-10 rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-4 shadow-lg"
      style={{ left: Math.max(0, left), width: WIDTH }}
    >
      <p className="text-[13px] font-semibold text-[var(--cat-ink)]">{longDate(point.time)}</p>
      <ul className="mt-2 space-y-1.5">
        {rows.map(s => (
          <li key={s.name} className="flex items-center gap-2.5 text-[13px]">
            <span
              aria-hidden
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            <span className="min-w-0 flex-1 truncate text-[var(--cat-ink)]">{s.name}</span>
            <span className="font-semibold text-[var(--cat-ink)] tabular-nums">
              {s.values[index] ?? 0}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 border-t border-[var(--cat-border)] pt-2.5 text-[12.5px] text-[var(--cat-ink-3)]">
        Across {answers} {answers === 1 ? 'answer' : 'answers'}
      </p>
    </div>
  )
}
