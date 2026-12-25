'use client'

import { useId, useState, type MouseEvent } from 'react'

import { shortDay } from '@/features/catalyst/components/agent-page/charts/chart-format'
import {
  axisTicks,
  niceMax,
  smoothPath,
  type DayCount,
  type Point,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import { ChartAxis } from '@/features/catalyst/components/agent-page/charts/ChartAxis'
import { ChartTip } from '@/features/catalyst/components/agent-page/charts/ChartTip'

interface TrendAreaProps {
  days: DayCount[]
  color: string
}

const GRID_LINES = 4
/** The plot is drawn in a 100 x 100 box and stretched to its frame; strokes do not scale. */
const BOX = 100

function toPoints(days: DayCount[], max: number): Point[] {
  const last = Math.max(days.length - 1, 1)
  return days.map((day, index) => ({
    x: (index / last) * BOX,
    y: BOX - (day.count / max) * BOX,
  }))
}

interface PlotProps {
  points: Point[]
  color: string
}

/** The line and the soft fill under it. */
function Plot({ points, color }: PlotProps): JSX.Element {
  const id = useId()
  const line = smoothPath(points)
  return (
    <svg
      viewBox={`0 0 ${String(BOX)} ${String(BOX)}`}
      preserveAspectRatio="none"
      className="absolute inset-0 size-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.22" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`${line} L ${String(BOX)} ${String(BOX)} L 0 ${String(BOX)} Z`}
        fill={`url(#${id})`}
      />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/** The day under the pointer: a dashed line down to the axis and a dot on the curve. */
function Marker({ point, color }: { point: Point; color: string }): JSX.Element {
  return (
    <>
      <span
        aria-hidden
        className="absolute inset-y-0 border-l border-dashed border-[var(--cat-ink-3)]"
        style={{ left: `${String(point.x)}%` }}
      />
      <span
        aria-hidden
        className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--cat-card)]"
        style={{ left: `${String(point.x)}%`, top: `${String(point.y)}%`, background: color }}
      />
    </>
  )
}

/**
 * A smooth line over a soft fill, on a dashed grid with a numbered axis. Moving the
 * pointer over it marks the nearest day and shows its count.
 */
export function TrendArea({ days, color }: TrendAreaProps): JSX.Element {
  const [active, setActive] = useState<number | null>(null)
  const max = niceMax(Math.max(1, ...days.map(day => day.count)))
  const points = toPoints(days, max)
  const move = (event: MouseEvent<HTMLDivElement>): void => {
    const box = event.currentTarget.getBoundingClientRect()
    const at = box.width > 0 ? (event.clientX - box.left) / box.width : 0
    setActive(Math.min(days.length - 1, Math.max(0, Math.round(at * (days.length - 1)))))
  }
  const day = active === null ? undefined : days[active]
  const point = active === null ? undefined : points[active]
  return (
    <div className="pl-7">
      <div
        className="relative h-[132px]"
        role="img"
        aria-label={`Count on each of the last ${String(days.length)} days`}
        onMouseMove={move}
        onMouseLeave={() => setActive(null)}
      >
        <ChartAxis ticks={axisTicks(max, GRID_LINES)} />
        <Plot points={points} color={color} />
        {day && point && <Marker point={point} color={color} />}
        {day && point && (
          <ChartTip
            title={shortDay(day.day)}
            value={String(day.count)}
            color={color}
            left={point.x}
          />
        )}
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[var(--cat-ink-3)]">
        <span>{days[0] ? shortDay(days[0].day) : ''}</span>
        <span>{days.length > 1 ? shortDay(days[days.length - 1].day) : ''}</span>
      </div>
    </div>
  )
}
