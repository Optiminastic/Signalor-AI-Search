'use client'

import { useState } from 'react'
import type { KeyboardEvent, PointerEvent, SVGProps } from 'react'

import { ChartFrame } from '@/features/catalyst/components/ChartFrame'
import {
  indexAtFraction,
  PAD_L,
  PAD_R,
  xOf,
  ticksFor,
  yOf,
  type Size,
} from '@/features/catalyst/components/insights/chart-geometry'
import { ActiveMarker, ReadoutPanel } from '@/features/catalyst/components/insights/ChartReadout'
import type { TrendSeries } from '@/hooks/useInsights'

const W = 680
const DEFAULT_H = 180

function linePoints(points: number[], { width, height, max }: Size): string {
  return points
    .map((v, i) => `${xOf(i, points.length, width).toFixed(1)},${yOf(v, height, max).toFixed(1)}`)
    .join(' ')
}

function GridLines({ width, height, max }: Size): JSX.Element {
  return (
    <>
      {ticksFor(max).map(tick => (
        <g key={tick}>
          <line
            x1={PAD_L}
            x2={width - PAD_R}
            y1={yOf(tick, height, max)}
            y2={yOf(tick, height, max)}
            stroke="var(--cat-grid)"
          />
          <text
            x={PAD_L - 6}
            y={yOf(tick, height, max) + 3}
            fontSize={9}
            textAnchor="end"
            fill="var(--cat-ink-3)"
          >
            {tick}
          </text>
        </g>
      ))}
    </>
  )
}

/** The first and last labels align to the plot's edges so they're never clipped. */
function anchorFor(index: number, count: number): 'start' | 'middle' | 'end' {
  if (count <= 1) return 'middle'
  if (index === 0) return 'start'
  return index === count - 1 ? 'end' : 'middle'
}

/** At most ~6 labels, thinned by a fixed step so the axis never crowds. */
function XLabels({ labels, width, height }: Size & { labels: string[] }): JSX.Element {
  const step = labels.length <= 6 ? 1 : Math.ceil(labels.length / 6)
  return (
    <>
      {/* Positioned from the label's own index. This used to thin the list first
          and then recover the index with `labels.indexOf(label)`, which returns
          the FIRST match — so once a label repeated (a year of weeks puts "Aug
          10" on the axis twice) the later one was drawn on top of the earlier
          one's tick. */}
      {labels.map((label, i) => {
        if (!label || i % step !== 0) return null
        return (
          <text
            key={i}
            x={xOf(i, labels.length, width)}
            y={height - 6}
            fontSize={9}
            textAnchor={anchorFor(i, labels.length)}
            fill="var(--cat-ink-3)"
          >
            {label}
          </text>
        )
      })}
    </>
  )
}

function SeriesLine({ s, size }: { s: TrendSeries; size: Size }): JSX.Element {
  return (
    <g>
      <polyline
        points={linePoints(s.points, size)}
        fill="none"
        stroke={s.color}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      {s.points.map((v, i) => (
        <circle
          key={i}
          cx={xOf(i, s.points.length, size.width)}
          cy={yOf(v, size.height, size.max)}
          r={2.5}
          fill="var(--color-background-primary-default)"
          stroke={s.color}
          strokeWidth={1.5}
        />
      ))}
    </g>
  )
}

/** Hover / arrow-key state for the readout: which data index is active, if any. */
function useActiveIndex(
  count: number,
  width: number,
): {
  active: number | null
  clear: () => void
  onPointerMove: (e: PointerEvent<SVGSVGElement>) => void
  onKeyDown: (e: KeyboardEvent<SVGSVGElement>) => void
  onFocus: () => void
} {
  const [active, setActive] = useState<number | null>(null)
  const move = (step: number): void =>
    setActive(current => Math.max(0, Math.min(count - 1, (current ?? count - 1) + step)))
  return {
    active,
    clear: () => setActive(null),
    onPointerMove: e => {
      const rect = e.currentTarget.getBoundingClientRect()
      setActive(indexAtFraction((e.clientX - rect.left) / rect.width, count, width))
    },
    onKeyDown: e => {
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
      if (e.key === 'Escape') setActive(null)
    },
    onFocus: () => setActive(count - 1),
  }
}

interface MultiLineChartProps {
  series: TrendSeries[]
  xLabels: string[]
  /** viewBox height; the SVG scales to its container width at this aspect ratio. */
  height?: number
  /** viewBox width (default 680). Use a smaller one in narrow columns so labels stay legible. */
  width?: number
  /** Show every series' value at the hovered (or arrow-key focused) point. */
  readout?: boolean
  /** Accessible name for the chart when `readout` makes it focusable. */
  label?: string
  /** Value at the top gridline (default 100). Lower it when every series is small. */
  yMax?: number
}

type ActiveIndex = ReturnType<typeof useActiveIndex>

interface Readout {
  hover: ActiveIndex
  /** The active data index (0 when none). */
  index: number
  /** Whether the marker and panel are drawn. */
  show: boolean
  /** Handlers that make the SVG focusable and readable; empty when the readout is off. */
  svgProps: SVGProps<SVGSVGElement>
}

/** Everything the optional hover / arrow-key readout needs, off unless `enabled`. */
interface ReadoutOptions {
  enabled: boolean
  count: number
  width: number
  label: string
}

function useReadout({ enabled, count, width, label }: ReadoutOptions): Readout {
  const hover = useActiveIndex(count, width)
  const svgProps: SVGProps<SVGSVGElement> = enabled
    ? {
        tabIndex: 0,
        role: 'group',
        'aria-label': `${label}. Use the left and right arrow keys to read values.`,
        onPointerMove: hover.onPointerMove,
        onKeyDown: hover.onKeyDown,
        onFocus: hover.onFocus,
        onBlur: hover.clear,
      }
    : {}
  return {
    hover,
    index: hover.active ?? 0,
    show: enabled && hover.active !== null && count > 0,
    svgProps,
  }
}

/** Grid, axis labels and one line per series. */
function ChartLayers({
  series,
  xLabels,
  size,
}: {
  series: TrendSeries[]
  xLabels: string[]
  size: Size
}): JSX.Element {
  return (
    <>
      <GridLines {...size} />
      <XLabels labels={xLabels} {...size} />
      {series.map(s => (
        <SeriesLine key={s.key} s={s} size={size} />
      ))}
    </>
  )
}

/** Multi-series 0-100% line chart (inline SVG, no chart lib). */
export function MultiLineChart({
  series,
  xLabels,
  height = DEFAULT_H,
  width = W,
  readout = false,
  label = 'Trend chart',
  yMax = 100,
}: MultiLineChartProps): JSX.Element {
  const size = { width, height, max: yMax }
  const count = xLabels.length
  const { hover, index, show, svgProps } = useReadout({ enabled: readout, count, width, label })
  return (
    <ChartFrame>
      <div className="relative" onPointerLeave={hover.clear}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cat-ink-3)]"
          {...svgProps}
        >
          <ChartLayers series={series} xLabels={xLabels} size={size} />
          {show && <ActiveMarker index={index} count={count} series={series} size={size} />}
        </svg>
        {show && (
          <ReadoutPanel
            index={index}
            count={count}
            label={xLabels[index] ?? ''}
            series={series}
            width={width}
          />
        )}
      </div>
    </ChartFrame>
  )
}
