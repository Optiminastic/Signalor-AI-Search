'use client'

import { useId } from 'react'

import { BarTooltip } from '@/features/catalyst/components/overview/BarTooltip'
import { ChartGrid } from '@/features/catalyst/components/overview/ChartGrid'
import { ChartXLabels } from '@/features/catalyst/components/overview/ChartXLabels'
import {
  barCenter,
  barWidth,
  stackSegments,
  yOfValue,
  type Frame,
} from '@/features/catalyst/components/overview/stacked-bars'
import {
  useActiveIndex,
  type ActiveIndex,
} from '@/features/catalyst/components/overview/useActiveIndex'
import type { PlayerSeries } from '@/features/catalyst/overview-metrics'

const INACTIVE_OPACITY = 0.3
const CORNER = 5
/** A bar whose total is 0 still gets a hairline on the baseline, so the analysis shows. */
const EMPTY_BAR = 2

interface StackedBarChartProps {
  series: PlayerSeries[]
  /** One label per bar (the analysis date). */
  labels: string[]
  width: number
  height: number
  /** Value at the top gridline. */
  max: number
  /** Accessible name. */
  label: string
}

type BarState = 'idle' | 'active' | 'dimmed'

interface BarProps {
  series: PlayerSeries[]
  index: number
  frame: Frame
  /** idle: nothing hovered, full colour; active: the hovered bar; dimmed: the others. */
  state: BarState
  ids: { clip: string; hatch: string }
}

function EmptyBar({ index, frame }: { index: number; frame: Frame }): JSX.Element {
  const width = barWidth(frame)
  return (
    <rect
      x={barCenter(index, frame) - width / 2}
      y={yOfValue(0, frame) - EMPTY_BAR}
      width={width}
      height={EMPTY_BAR}
      rx={1}
      fill="var(--cat-ink-3)"
      opacity={0.4}
    />
  )
}

function Bar({ series, index, frame, state, ids }: BarProps): JSX.Element {
  const width = barWidth(frame)
  const x = barCenter(index, frame) - width / 2
  const values = series.map(s => ({ key: s.key, value: s.points[index] ?? 0 }))
  const segments = stackSegments(values, frame)
  const top = Math.min(...segments.map(s => s.y))
  const total = yOfValue(0, frame) - top
  if (total < 0.5) return <EmptyBar index={index} frame={frame} />
  const clipId = `${ids.clip}-${index}`
  return (
    <g>
      <clipPath id={clipId}>
        <rect x={x} y={top} width={width} height={total} rx={CORNER} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        {segments.map((seg, i) => (
          <rect
            key={seg.key}
            x={x}
            y={seg.y}
            width={width}
            height={seg.height}
            fill={series[i]?.color}
            fillOpacity={state === 'dimmed' ? INACTIVE_OPACITY : 1}
          />
        ))}
        {state === 'active' && (
          <rect x={x} y={top} width={width} height={total} fill={`url(#${ids.hatch})`} />
        )}
      </g>
    </g>
  )
}

/** Full colour for every bar until one is hovered; then it stands out and the rest dim. */
export function barState(index: number, hovered: number | null): BarState {
  if (hovered === null) return 'idle'
  return index === hovered ? 'active' : 'dimmed'
}

/** The diagonal stripes laid over the active bar. */
function Hatch({ id }: { id: string }): JSX.Element {
  return (
    <defs>
      <pattern
        id={id}
        width={6}
        height={6}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <line x1={0} y1={0} x2={0} y2={6} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={2.5} />
      </pattern>
    </defs>
  )
}

interface BarsSvgProps {
  series: PlayerSeries[]
  labels: string[]
  frame: Frame
  bars: ActiveIndex
  label: string
}

/** The drawing: gridlines, the bars and the date labels, focusable for arrow keys. */
function BarsSvg({ series, labels, frame, bars, label }: BarsSvgProps): JSX.Element {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ids = { clip: `${id}-clip`, hatch: `${id}-hatch` }
  return (
    <svg
      width={frame.width}
      height={frame.height}
      role="group"
      tabIndex={0}
      aria-label={`${label}. Use the left and right arrow keys to read each analysis.`}
      className="block rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cat-ink-3)]"
      onPointerMove={bars.onPointerMove}
      onPointerLeave={bars.onPointerLeave}
      onKeyDown={bars.onKeyDown}
    >
      <Hatch id={ids.hatch} />
      <ChartGrid frame={frame} />
      {labels.map((_, i) => (
        <Bar
          key={i}
          series={series}
          index={i}
          frame={frame}
          state={barState(i, bars.hovered)}
          ids={ids}
        />
      ))}
      <ChartXLabels labels={labels} frame={frame} active={bars.hovered ?? -1} highlight="bold" />
    </svg>
  )
}

/** Stacked bars, one per analysis, all in full colour; hovering one stripes it, dims the rest and shows its readout. */
export function StackedBarChart({
  series,
  labels,
  width,
  height,
  max,
  label,
}: StackedBarChartProps): JSX.Element {
  const frame: Frame = { width, height, max, count: labels.length }
  const bars = useActiveIndex(frame)
  const hovered = bars.hovered
  const tooltipLeft = barCenter(hovered ?? 0, frame) + barWidth(frame) / 2
  return (
    <div className="relative">
      <BarsSvg series={series} labels={labels} frame={frame} bars={bars} label={label} />
      {hovered !== null && (
        <BarTooltip
          label={labels[hovered] ?? ''}
          series={series}
          index={hovered}
          left={tooltipLeft}
          flip={tooltipLeft > width * 0.62}
        />
      )}
    </div>
  )
}
