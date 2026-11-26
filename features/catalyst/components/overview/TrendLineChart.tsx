'use client'

import { useId } from 'react'

import { BarTooltip } from '@/features/catalyst/components/overview/BarTooltip'
import { ChartGrid } from '@/features/catalyst/components/overview/ChartGrid'
import { ChartXLabels } from '@/features/catalyst/components/overview/ChartXLabels'
import {
  barCenter,
  PAD_TOP,
  yOfValue,
  type Frame,
} from '@/features/catalyst/components/overview/stacked-bars'
import {
  useActiveIndex,
  type ActiveIndex,
} from '@/features/catalyst/components/overview/useActiveIndex'
import type { PlayerSeries } from '@/features/catalyst/overview-metrics'

const BRAND_STROKE = 2
const RIVAL_STROKE = 1.5
const DOT = 3.5
/** Gradient fill under each line: strongest at the line, gone by the baseline. */
const BRAND_FILL = 0.22
const RIVAL_FILL = 0.12
/** Past this share of the width the tooltip opens to the left instead. */
const FLIP_AT = 0.62

interface TrendLineChartProps {
  series: PlayerSeries[]
  labels: string[]
  width: number
  height: number
  /** Value at the top gridline. */
  max: number
  /** Accessible name. */
  label: string
}

/**
 * A smooth SVG path through one series' points, one per analysis. Each segment's
 * control points sit level with its ends, so the curve never overshoots a value.
 */
export function linePath(points: number[], frame: Frame): string {
  const xy = points.map((v, i) => [barCenter(i, frame), yOfValue(v, frame)] as const)
  return xy
    .map(([x, y], i) => {
      const prev = xy[i - 1]
      if (!prev) return `M${x},${y}`
      const mid = (prev[0] + x) / 2
      return `C${mid},${prev[1]} ${mid},${y} ${x},${y}`
    })
    .join(' ')
}

/** The line's path closed down to the baseline, for the fill under it. */
export function areaPath(points: number[], frame: Frame): string {
  if (points.length === 0) return ''
  const base = yOfValue(0, frame)
  const lastX = barCenter(points.length - 1, frame)
  return `${linePath(points, frame)} L${lastX},${base} L${barCenter(0, frame)},${base} Z`
}

interface SeriesLineProps {
  series: PlayerSeries
  frame: Frame
  gradientId: string
}

/** One brand: a soft colour fill fading to the baseline, and its line on top. */
function SeriesLine({ series, frame, gradientId }: SeriesLineProps): JSX.Element {
  return (
    <g>
      <defs>
        <linearGradient id={gradientId} x1={0} y1={0} x2={0} y2={1}>
          <stop
            offset="0%"
            stopColor={series.color}
            stopOpacity={series.isBrand ? BRAND_FILL : RIVAL_FILL}
          />
          <stop offset="100%" stopColor={series.color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={areaPath(series.points, frame)} fill={`url(#${gradientId})`} />
      <path
        d={linePath(series.points, frame)}
        fill="none"
        stroke={series.color}
        strokeWidth={series.isBrand ? BRAND_STROKE : RIVAL_STROKE}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  )
}

interface CrosshairProps {
  series: PlayerSeries[]
  frame: Frame
  index: number
}

/** The dashed guide at the active analysis, with a dot where each line crosses it. */
function Crosshair({ series, frame, index }: CrosshairProps): JSX.Element {
  const x = barCenter(index, frame)
  return (
    <g>
      <line
        x1={x}
        x2={x}
        y1={PAD_TOP}
        y2={yOfValue(0, frame)}
        stroke="var(--cat-ink-3)"
        strokeDasharray="3 3"
      />
      {series.map(s => (
        <circle
          key={s.key}
          cx={x}
          cy={yOfValue(s.points[index] ?? 0, frame)}
          r={DOT}
          fill="var(--cat-card)"
          stroke={s.color}
          strokeWidth={2}
        />
      ))}
    </g>
  )
}

interface LinesSvgProps {
  series: PlayerSeries[]
  labels: string[]
  frame: Frame
  hover: ActiveIndex
  label: string
}

/** The drawing: gridlines, a line per brand, the hover guide and the dates. */
function LinesSvg({ series, labels, frame, hover, label }: LinesSvgProps): JSX.Element {
  // Your brand is drawn last so it sits on top of the competitors.
  const ordered = [...series].sort((a, b) => Number(a.isBrand) - Number(b.isBrand))
  // SVG url(#id) references break on spaces and symbols, so ids use only safe characters.
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  return (
    <svg
      width={frame.width}
      height={frame.height}
      role="group"
      tabIndex={0}
      aria-label={`${label}. Use the left and right arrow keys to read each analysis.`}
      className="block rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cat-ink-3)]"
      onPointerMove={hover.onPointerMove}
      onPointerLeave={hover.onPointerLeave}
      onKeyDown={hover.onKeyDown}
    >
      <ChartGrid frame={frame} />
      {ordered.map((s, i) => (
        <SeriesLine key={s.key} series={s} frame={frame} gradientId={`${id}-fill-${i}`} />
      ))}
      {labels.length > 0 && <Crosshair series={ordered} frame={frame} index={hover.active} />}
      <ChartXLabels labels={labels} frame={frame} active={hover.active} highlight="pill" />
    </svg>
  )
}

/** One line per brand across the analyses; hovering shows a guide, dots and every value. */
export function TrendLineChart({
  series,
  labels,
  width,
  height,
  max,
  label,
}: TrendLineChartProps): JSX.Element {
  const frame: Frame = { width, height, max, count: labels.length }
  const hover = useActiveIndex(frame)
  const tooltipLeft = barCenter(hover.active, frame)
  return (
    <div className="relative">
      <LinesSvg series={series} labels={labels} frame={frame} hover={hover} label={label} />
      {labels.length > 0 && (
        <BarTooltip
          label={labels[hover.active] ?? ''}
          series={series}
          index={hover.active}
          left={tooltipLeft}
          flip={tooltipLeft > width * FLIP_AT}
        />
      )}
    </div>
  )
}
