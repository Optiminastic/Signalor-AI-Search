'use client'

import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react'

import type {
  ChartHover,
  ChartSeries,
} from '@/features/catalyst/components/layered-chart/chart-types'
import { ChartAxes } from '@/features/catalyst/components/layered-chart/ChartAxes'
import {
  ChartCrosshair,
  ChartLayers,
} from '@/features/catalyst/components/layered-chart/ChartLayers'
import { ChartTooltip } from '@/features/catalyst/components/layered-chart/ChartTooltip'
import {
  CHART_HEIGHT,
  nearestIndex,
  xAt,
  type Plot,
} from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import { niceTicks } from '@/features/catalyst/prompt-trend'
import { useElementSize } from '@/hooks/useElementSize'

const PERCENT_TICKS = [0, 25, 50, 75, 100]

interface LayeredChartProps {
  title: string
  /** Each check's day in ms, oldest first. */
  times: number[]
  /** Only the lines to draw. */
  series: ChartSeries[]
  hover: ChartHover
  unit?: '' | '%'
  /** The last line of the hover card for a day. */
  footer?: (index: number) => string
}

function ticksFor(series: ChartSeries[], unit: string): number[] {
  const ticks = niceTicks(Math.max(0, ...series.flatMap(s => s.values)))
  return unit === '%' && (ticks[ticks.length - 1] ?? 0) > 100 ? PERCENT_TICKS : ticks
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
    onClick: e => hover.onPick?.(nearestIndex(pointerX(e), plot)),
    onKeyDown: e => {
      const at = hover.index ?? last
      if (e.key === 'ArrowLeft') hover.onHover(Math.max(0, at - 1))
      if (e.key === 'ArrowRight') hover.onHover(Math.min(last, at + 1))
      if (e.key === 'Enter') hover.onPick?.(at)
    },
  }
}

function summary({ title, series, unit = '' }: LayeredChartProps): string {
  const latest = series.map(s => `${s.name} ${s.values[s.values.length - 1] ?? 0}${unit}`)
  return `${title} by day. Latest: ${latest.join(', ')}. Use the arrow keys to read each day.`
}

const SVG_CLASS =
  'block max-w-full rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[var(--cat-ink-3)]'

interface PlotSvgProps {
  chart: LayeredChartProps
  plot: Plot
  ticks: number[]
  index: number | null
}

function PlotSvg({ chart, plot, ticks, index }: PlotSvgProps): JSX.Element {
  const { series, hover, unit = '' } = chart
  return (
    <svg
      width={plot.width}
      height={plot.height}
      tabIndex={0}
      role="img"
      aria-label={summary(chart)}
      className={`${SVG_CLASS} ${hover.onPick ? 'cursor-pointer' : ''}`}
      {...chartEvents(plot, hover)}
    >
      <ChartAxes plot={plot} ticks={ticks} unit={unit} />
      <ChartLayers series={series} plot={plot} />
      {index !== null && <ChartCrosshair index={index} series={series} plot={plot} />}
    </svg>
  )
}

function NothingTicked(): JSX.Element {
  return (
    <p
      className="flex items-center justify-center text-[13px] text-[var(--cat-ink-3)]"
      style={{ height: CHART_HEIGHT }}
    >
      Tick a name to show its line.
    </p>
  )
}

/** Changing a filter can shorten the days while one is still hovered. */
function hoveredDay({ hover, times }: LayeredChartProps): number | null {
  return hover.index !== null && hover.index < times.length ? hover.index : null
}

/** Layered lines over the days that were checked, with a dot under the plot for each check. */
export function LayeredChart(props: LayeredChartProps): JSX.Element {
  const { times, series, unit = '', footer } = props
  const [ref, size] = useElementSize<HTMLDivElement>()
  const ticks = ticksFor(series, unit)
  const max = ticks[ticks.length - 1] ?? 1
  const plot: Plot = { width: size.width || 640, height: CHART_HEIGHT, times, max }
  const index = hoveredDay(props)
  return (
    <div ref={ref} className="relative">
      {series.length === 0 ? (
        <NothingTicked />
      ) : (
        <PlotSvg chart={props} plot={plot} ticks={ticks} index={index} />
      )}
      {index !== null && series.length > 0 && (
        <ChartTooltip
          index={index}
          time={times[index] ?? 0}
          series={series}
          unit={unit}
          footer={footer?.(index)}
          at={{ x: xAt(index, plot), width: plot.width }}
        />
      )}
      {times.length === 1 && (
        <p className="mt-2 text-[12px] text-[var(--cat-ink-3)]">
          One check so far. The dotted part holds its number until the next one.
        </p>
      )}
    </div>
  )
}
