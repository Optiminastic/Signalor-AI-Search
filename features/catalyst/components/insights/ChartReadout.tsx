import {
  xOf,
  yOf,
  PAD_T,
  PAD_B,
  type Size,
} from '@/features/catalyst/components/insights/chart-geometry'
import type { TrendSeries } from '@/hooks/useInsights'

interface MarkerProps {
  index: number
  count: number
  series: TrendSeries[]
  size: Size
}

/** Inside the SVG: a hairline at the active point and a filled dot on each line. */
export function ActiveMarker({ index, count, series, size }: MarkerProps): JSX.Element {
  const x = xOf(index, count, size.width)
  return (
    <g pointerEvents="none">
      <line
        x1={x}
        x2={x}
        y1={PAD_T}
        y2={size.height - PAD_B}
        stroke="var(--cat-ink-3)"
        strokeDasharray="3 3"
      />
      {series.map(s => {
        const value = s.points[index]
        if (value === undefined) return null
        return (
          <circle key={s.key} cx={x} cy={yOf(value, size.height, size.max)} r={4} fill={s.color} />
        )
      })}
    </g>
  )
}

interface PanelProps {
  index: number
  count: number
  label: string
  series: TrendSeries[]
  width: number
}

/** Outside the SVG: the date and every series' value at the active point. */
export function ReadoutPanel({ index, count, label, series, width }: PanelProps): JSX.Element {
  const left = (xOf(index, count, width) / width) * 100
  const flip = left > 60
  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute top-2 z-10 min-w-[160px] rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 py-2 shadow-md shadow-black/5"
      style={{ left: `${left}%`, transform: `translateX(${flip ? 'calc(-100% - 10px)' : '10px'})` }}
    >
      <p className="mb-1.5 text-[11px] text-[var(--cat-ink-3)]">{label}</p>
      <ul className="flex flex-col gap-1">
        {series.map(s => (
          <li key={s.key} className="flex items-center gap-2 text-[12px]">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            <span className="flex-1 truncate text-[var(--cat-ink-2)]">{s.label}</span>
            <span className="font-medium text-[var(--cat-ink)] tabular-nums">
              {s.points[index] === undefined ? '-' : `${s.points[index]}%`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
