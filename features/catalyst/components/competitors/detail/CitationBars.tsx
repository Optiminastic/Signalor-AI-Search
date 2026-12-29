'use client'

import { plural, RIVAL_COLOR } from '@/features/catalyst/competitor-analysis'
import {
  longDate,
  shortDate,
} from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import { drawDelay } from '@/features/catalyst/draw'
import { niceTicks } from '@/features/catalyst/prompt-trend'
import { useElementSize } from '@/hooks/useElementSize'
import type { CompetitorCompare } from '@/lib/api/competitor-analysis'

const HEIGHT = 180
const LEFT = 30
const TOP = 18
const BOTTOM = 24
const MAX_BAR = 56
const LABEL_WIDTH = 48

interface BarDay {
  time: number
  value: number
}

const y = (value: number, max: number): number => TOP + (1 - value / max) * (HEIGHT - TOP - BOTTOM)
const describe = (day: BarDay): string => `${longDate(day.time)}: ${plural(day.value, 'link')}`

function Grid({ ticks, width }: { ticks: number[]; width: number }): JSX.Element {
  const max = ticks[ticks.length - 1] ?? 1
  return (
    <g>
      {ticks.map(t => (
        <g key={t}>
          <line x1={LEFT} x2={width} y1={y(t, max)} y2={y(t, max)} stroke="var(--cat-grid)" />
          <text x={LEFT - 8} y={y(t, max) + 4} textAnchor="end">
            {t}
          </text>
        </g>
      ))}
    </g>
  )
}

interface BarProps {
  day: BarDay
  max: number
  /** The bar's middle and the room it has, px. */
  at: { x: number; slot: number }
  /** Dates are thinned so they never touch; only the last bar shows its number. */
  dated: boolean
  last: boolean
}

function Bar({ day, max, at, dated, last }: BarProps): JSX.Element {
  const width = Math.min(MAX_BAR, at.slot * 0.78)
  const top = y(day.value, max)
  return (
    <g textAnchor="middle">
      <title>{describe(day)}</title>
      <rect
        className="cat-grow"
        style={drawDelay((at.x / 1000) * 400)}
        x={at.x - width / 2}
        y={top}
        width={width}
        height={y(0, max) - top}
        rx={3}
        fill={RIVAL_COLOR}
      />
      {dated && (
        <text
          x={last ? at.x + width / 2 : at.x}
          y={HEIGHT - 6}
          textAnchor={last ? 'end' : 'middle'}
        >
          {shortDate(day.time)}
        </text>
      )}
      {last && (
        <text x={at.x} y={top - 6} fontWeight={600} fill="var(--cat-ink)">
          {day.value}
        </text>
      )}
    </g>
  )
}

/** Links to the competitor's site as they stood after each day with new answers. */
export function CitationBars({ data }: { data: CompetitorCompare }): JSX.Element {
  const [ref, size] = useElementSize<HTMLDivElement>()
  const width = size.width || 600
  const days = data.trend.map(p => ({
    time: new Date(`${p.date}T00:00`).getTime(),
    value: p.rival.citations,
  }))
  const ticks = niceTicks(Math.max(1, ...days.map(d => d.value)))
  const slot = (width - LEFT) / days.length
  const every = Math.ceil(LABEL_WIDTH / slot)
  const last = days.length - 1
  return (
    <div ref={ref}>
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label={days.map(describe).join(', ')}
        className="block max-w-full"
        fontSize={11.5}
        fill="var(--cat-ink-3)"
      >
        <Grid ticks={ticks} width={width} />
        {days.map((day, i) => (
          <Bar
            key={day.time}
            day={day}
            max={ticks[ticks.length - 1] ?? 1}
            at={{ x: LEFT + slot * (i + 0.5), slot }}
            dated={(last - i) % every === 0}
            last={i === last}
          />
        ))}
      </svg>
    </div>
  )
}
