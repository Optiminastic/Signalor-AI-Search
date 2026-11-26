'use client'

import { useId, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

import { BarTooltip } from '@/features/catalyst/components/overview/BarTooltip'
import {
  barAt,
  barCenter,
  barWidth,
  gridValues,
  labelStep,
  PAD_BOTTOM,
  PAD_LEFT,
  PAD_RIGHT,
  stackSegments,
  yOfValue,
  type Frame,
} from '@/features/catalyst/components/overview/stacked-bars'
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

/** Which bar is highlighted: the hovered (or arrow-key) one, else the latest. */
function useActiveBar(frame: Frame): {
  active: number
  onPointerMove: (e: PointerEvent<SVGSVGElement>) => void
  onPointerLeave: () => void
  onKeyDown: (e: KeyboardEvent<SVGSVGElement>) => void
} {
  const last = frame.count - 1
  const [chosen, setChosen] = useState<number | null>(null)
  const active = Math.min(chosen ?? last, last)
  const move = (step: number): void => setChosen(Math.max(0, Math.min(last, active + step)))
  return {
    active,
    onPointerMove: e =>
      setChosen(barAt(e.clientX - e.currentTarget.getBoundingClientRect().left, frame)),
    onPointerLeave: () => setChosen(null),
    onKeyDown: e => {
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
    },
  }
}

function Grid({ frame }: { frame: Frame }): JSX.Element {
  return (
    <g>
      {gridValues(frame.max).map(v => (
        <g key={v}>
          <line
            x1={PAD_LEFT}
            x2={frame.width - PAD_RIGHT}
            y1={yOfValue(v, frame)}
            y2={yOfValue(v, frame)}
            stroke="var(--cat-grid)"
          />
          <text
            x={PAD_LEFT - 10}
            y={yOfValue(v, frame) + 4}
            fontSize={11}
            textAnchor="end"
            fill="var(--cat-ink-3)"
          >
            {v}%
          </text>
        </g>
      ))}
    </g>
  )
}

interface BarProps {
  series: PlayerSeries[]
  index: number
  frame: Frame
  active: boolean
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

function Bar({ series, index, frame, active, ids }: BarProps): JSX.Element {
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
            fillOpacity={active ? 1 : INACTIVE_OPACITY}
          />
        ))}
        {active && <rect x={x} y={top} width={width} height={total} fill={`url(#${ids.hatch})`} />}
      </g>
    </g>
  )
}

function XLabels({
  labels,
  frame,
  active,
}: {
  labels: string[]
  frame: Frame
  active: number
}): JSX.Element {
  const step = labelStep(labels.length)
  return (
    <g>
      {labels.map((text, i) =>
        i % step === 0 || i === active ? (
          <text
            key={i}
            x={barCenter(i, frame)}
            y={frame.height - PAD_BOTTOM + 20}
            fontSize={11.5}
            textAnchor="middle"
            fill={i === active ? 'var(--cat-ink)' : 'var(--cat-ink-3)'}
            fontWeight={i === active ? 600 : 400}
          >
            {text}
          </text>
        ) : null,
      )}
    </g>
  )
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

type ActiveBar = ReturnType<typeof useActiveBar>

interface BarsSvgProps {
  series: PlayerSeries[]
  labels: string[]
  frame: Frame
  bars: ActiveBar
  label: string
}

/** The drawing: gridlines, the bars and the date labels, focusable for arrow keys. */
function BarsSvg({ series, labels, frame, bars, label }: BarsSvgProps): JSX.Element {
  const id = useId().replace(/:/g, '')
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
      <Grid frame={frame} />
      {labels.map((_, i) => (
        <Bar key={i} series={series} index={i} frame={frame} active={i === bars.active} ids={ids} />
      ))}
      <XLabels labels={labels} frame={frame} active={bars.active} />
    </svg>
  )
}

/** Stacked bars, one per analysis; the active bar is saturated and striped, with a dark readout. */
export function StackedBarChart({
  series,
  labels,
  width,
  height,
  max,
  label,
}: StackedBarChartProps): JSX.Element {
  const frame: Frame = { width, height, max, count: labels.length }
  const bars = useActiveBar(frame)
  const tooltipLeft = barCenter(bars.active, frame) + barWidth(frame) / 2
  return (
    <div className="relative">
      <BarsSvg series={series} labels={labels} frame={frame} bars={bars} label={label} />
      {labels.length > 0 && (
        <BarTooltip
          label={labels[bars.active] ?? ''}
          series={series}
          index={bars.active}
          left={tooltipLeft}
          flip={tooltipLeft > width * 0.62}
        />
      )}
    </div>
  )
}
