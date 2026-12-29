import type { ChartSeries } from '@/features/catalyst/components/layered-chart/chart-types'
import { longDate } from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'

const WIDTH = 190
const OFFSET = 16

interface ChartTooltipProps {
  index: number
  time: number
  series: ChartSeries[]
  unit: string
  /** A last line under the numbers, e.g. how many answers they come from. */
  footer?: string
  /** Hovered x and the chart's width, px: the card flips left near the right edge. */
  at: { x: number; width: number }
}

/** The hovered day: every shown line's number that day, largest first. */
export function ChartTooltip(props: ChartTooltipProps): JSX.Element {
  const { index, time, series, unit, footer, at } = props
  const rows = [...series].sort((a, b) => (b.values[index] ?? 0) - (a.values[index] ?? 0))
  const flip = at.x + OFFSET + WIDTH > at.width
  const left = flip ? at.x - OFFSET - WIDTH : at.x + OFFSET
  return (
    <div
      role="status"
      className="pointer-events-none absolute top-0 z-10 rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-3 shadow-lg"
      style={{ left: Math.max(0, left), width: WIDTH }}
    >
      <p className="text-[12.5px] font-semibold text-[var(--cat-ink)]">{longDate(time)}</p>
      <ul className="mt-2 space-y-1.5">
        {rows.map(s => (
          <li key={s.name} className="flex items-center gap-2.5 text-[12.5px]">
            <span
              aria-hidden
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            <span className="min-w-0 flex-1 truncate text-[var(--cat-ink)]">{s.name}</span>
            <span className="font-semibold text-[var(--cat-ink)] tabular-nums">
              {s.values[index] ?? 0}
              {unit}
            </span>
          </li>
        ))}
      </ul>
      {footer && (
        <p className="mt-3 border-t border-[var(--cat-border)] pt-2.5 text-[12px] text-[var(--cat-ink-3)]">
          {footer}
        </p>
      )}
    </div>
  )
}
