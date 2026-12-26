'use client'

import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react'

import {
  CHART_HEIGHT,
  nearestIndex,
  PAD,
  shortDate,
  spreadLabels,
  xAt,
  xLabelIndexes,
  yAt,
  type Plot,
} from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import { TrendTooltip } from '@/features/catalyst/components/prompt-tracker/detail/overview/TrendTooltip'
import { niceTicks, type TrendPoint } from '@/features/catalyst/prompt-trend'
import { useElementSize } from '@/hooks/useElementSize'

export interface ChartSeries {
  name: string
  color: string
  isBrand: boolean
  /** One value per point. */
  values: number[]
}

/** Hover is shared by both charts, so one hover reads the same day on each. */
export interface ChartHover {
  index: number | null
  onHover: (index: number | null) => void
  /** Click or Enter: open that day's answers below. */
  onPick: (index: number) => void
}

interface BrandTrendChartProps {
  title: string
  points: TrendPoint[]
  series: ChartSeries[]
  hover: ChartHover
}

/** Horizontal gridlines with their values on the left. */
function ChartGrid({ ticks, plot }: { ticks: number[]; plot: Plot }): JSX.Element {
  return (
    <g>
      {ticks.map(t => (
        <g key={t}>
          <line
            x1={PAD.left}
            x2={plot.width - PAD.right}
            y1={yAt(t, plot)}
            y2={yAt(t, plot)}
            stroke="var(--cat-grid)"
          />
          <text
            x={PAD.left - 10}
            y={yAt(t, plot) + 4}
            fontSize={11.5}
            textAnchor="end"
            fill="var(--cat-ink-3)"
          >
            {t}
          </text>
        </g>
      ))}
    </g>
  )
}

/** Dates under the plot, thinned so they never touch. */
function ChartDates({ plot }: { plot: Plot }): JSX.Element {
  const y = plot.height - PAD.bottom + 20
  return (
    <g>
      {xLabelIndexes(plot).map(i => (
        <text
          key={i}
          x={xAt(i, plot)}
          y={y}
          fontSize={11.5}
          textAnchor="middle"
          fill="var(--cat-ink-3)"
        >
          {shortDate(plot.times[i] ?? 0)}
        </text>
      ))}
    </g>
  )
}

function points(values: number[], plot: Plot): string {
  return values.map((v, i) => `${xAt(i, plot).toFixed(1)},${yAt(v, plot).toFixed(1)}`).join(' ')
}

/** One line per brand; yours drawn last and a little heavier, so it reads on top. */
function ChartLines({ series, plot }: { series: ChartSeries[]; plot: Plot }): JSX.Element {
  const ordered = [...series].sort((a, b) => Number(a.isBrand) - Number(b.isBrand))
  return (
    <g>
      {ordered.map(s =>
        s.values.length === 1 ? (
          <circle
            key={s.name}
            cx={xAt(0, plot)}
            cy={yAt(s.values[0] ?? 0, plot)}
            r={4}
            fill={s.color}
          />
        ) : (
          <polyline
            key={s.name}
            points={points(s.values, plot)}
            fill="none"
            stroke={s.color}
            strokeWidth={s.isBrand ? 2.75 : 2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ),
      )}
    </g>
  )
}

function Dot({ x, y, color }: { x: number; y: number; color: string }): JSX.Element {
  return <circle cx={x} cy={y} r={4.5} fill={color} stroke="var(--cat-card)" strokeWidth={2} />
}

/** The hovered day: a rule down the plot and a dot on every line. */
function ChartCrosshair({
  index,
  series,
  plot,
}: {
  index: number
  series: ChartSeries[]
  plot: Plot
}): JSX.Element {
  const x = xAt(index, plot)
  return (
    <g pointerEvents="none">
      <line
        x1={x}
        x2={x}
        y1={PAD.top}
        y2={plot.height - PAD.bottom}
        stroke="var(--cat-ink-3)"
        strokeWidth={1}
      />
      {series.map(s => (
        <Dot key={s.name} x={x} y={yAt(s.values[index] ?? 0, plot)} color={s.color} />
      ))}
    </g>
  )
}

/** Brand name and latest number at the end of each line, spread so none overlap. */
function ChartEndLabels({ series, plot }: { series: ChartSeries[]; plot: Plot }): JSX.Element {
  const last = plot.times.length - 1
  const x = xAt(last, plot)
  const ys = series.map(s => yAt(s.values[last] ?? 0, plot))
  const labelYs = spreadLabels(ys, plot)
  return (
    <g pointerEvents="none">
      {series.map((s, i) => (
        <g key={s.name}>
          <Dot x={x} y={ys[i] ?? 0} color={s.color} />
          <text
            x={x + 12}
            y={(labelYs[i] ?? 0) + 4}
            fontSize={12.5}
            fontWeight={600}
            fill="var(--cat-ink)"
          >
            {s.name} {s.values[last] ?? 0}
          </text>
        </g>
      ))}
    </g>
  )
}

function usePlot(
  points: TrendPoint[],
  series: ChartSeries[],
  width: number,
): { plot: Plot; ticks: number[] } {
  const ticks = niceTicks(Math.max(0, ...series.flatMap(s => s.values)))
  const plot = {
    width,
    height: CHART_HEIGHT,
    times: points.map(p => p.time),
    max: ticks[ticks.length - 1] ?? 1,
  }
  return { plot, ticks }
}

function summary(title: string, series: ChartSeries[]): string {
  const latest = series.map(s => `${s.name} ${s.values[s.values.length - 1] ?? 0}`).join(', ')
  return `${title} by day. Latest: ${latest}. Use the arrow keys to read each day.`
}

interface ChartEvents {
  onPointerMove: (e: PointerEvent<SVGSVGElement>) => void
  onPointerLeave: () => void
  onBlur: () => void
  onClick: (e: MouseEvent<SVGSVGElement>) => void
  onKeyDown: (e: KeyboardEvent<SVGSVGElement>) => void
}

function pointerX(e: { clientX: number; currentTarget: SVGSVGElement }): number {
  return e.clientX - e.currentTarget.getBoundingClientRect().left
}

/** Pointer and arrow-key reading of the days; Enter or click opens that day. */
function chartEvents(plot: Plot, hover: ChartHover): ChartEvents {
  const last = plot.times.length - 1
  return {
    onPointerMove: e => hover.onHover(nearestIndex(pointerX(e), plot)),
    onPointerLeave: () => hover.onHover(null),
    onBlur: () => hover.onHover(null),
    onClick: e => hover.onPick(nearestIndex(pointerX(e), plot)),
    onKeyDown: e => {
      const at = hover.index ?? last
      if (e.key === 'ArrowLeft') hover.onHover(Math.max(0, at - 1))
      if (e.key === 'ArrowRight') hover.onHover(Math.min(last, at + 1))
      if (e.key === 'Enter') hover.onPick(at)
    },
  }
}

interface ChartSvgProps {
  title: string
  plot: Plot
  ticks: number[]
  series: ChartSeries[]
  hover: ChartHover
}

function ChartSvg({ title, plot, ticks, series, hover }: ChartSvgProps): JSX.Element {
  return (
    <svg
      width={plot.width}
      height={CHART_HEIGHT}
      tabIndex={0}
      role="img"
      aria-label={summary(title, series)}
      className="block cursor-pointer rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[var(--cat-ink-3)]"
      {...chartEvents(plot, hover)}
    >
      <ChartGrid ticks={ticks} plot={plot} />
      <ChartDates plot={plot} />
      <ChartLines series={series} plot={plot} />
      {hover.index !== null && <ChartCrosshair index={hover.index} series={series} plot={plot} />}
      <ChartEndLabels series={series} plot={plot} />
    </svg>
  )
}

/** Each charted brand as a line over the days with answers. */
export function BrandTrendChart({
  title,
  points,
  series,
  hover,
}: BrandTrendChartProps): JSX.Element {
  const [ref, size] = useElementSize<HTMLDivElement>()
  const { plot, ticks } = usePlot(points, series, size.width || 800)
  const point = hover.index === null ? undefined : points[hover.index]
  return (
    <div>
      <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">{title}</h3>
      <div ref={ref} className="relative mt-3">
        <ChartSvg title={title} plot={plot} ticks={ticks} series={series} hover={hover} />
        {point && hover.index !== null && (
          <TrendTooltip
            point={point}
            index={hover.index}
            series={series}
            at={{ x: xAt(hover.index, plot), width: plot.width }}
          />
        )}
      </div>
    </div>
  )
}
