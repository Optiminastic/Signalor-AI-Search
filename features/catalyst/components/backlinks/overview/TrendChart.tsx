'use client'

import { useState, type MouseEvent } from 'react'

import { Draw } from '@/features/catalyst/components/Draw'
import type { CompareRow } from '@/lib/api/backlinkExplorer'

import { formatCount, monthLabel, monthYear } from '../profile/profile-format'

import { allMonths, leftPad, niceTicks, seriesColor } from './compare-format'

const W = 560
const H = 220
const PAD = { right: 12, top: 12, bottom: 24 }

export type Metric = 'authority' | 'referring_domains'

interface ChartProps {
  rows: CompareRow[]
  metric: Metric
  /** Domains switched off in the legend; they keep their colour slot. */
  hidden: Set<string>
}

interface Geometry {
  months: string[]
  ticks: number[]
  /** Space left of the plot for the Y-axis labels. */
  left: number
  x: (i: number) => number
  y: (v: number) => number
}

function geometry(rows: CompareRow[], metric: Metric, hidden: Set<string>): Geometry {
  const months = allMonths(rows)
  const shown = rows.filter(r => !hidden.has(r.domain))
  const max = Math.max(1, ...shown.flatMap(r => r.history.map(h => h[metric])))
  const ticks = metric === 'authority' ? [0, 25, 50, 75, 100] : niceTicks(max)
  const top = ticks[ticks.length - 1] || 1
  const span = Math.max(months.length - 1, 1)
  const left = leftPad(ticks)
  return {
    months,
    ticks,
    left,
    x: i => left + (i / span) * (W - left - PAD.right),
    y: v => H - PAD.bottom - (v / top) * (H - PAD.top - PAD.bottom),
  }
}

function linePath(row: CompareRow, metric: Metric, g: Geometry): string {
  const byMonth = new Map(row.history.map(h => [h.month, h[metric]]))
  return g.months
    .map((m, i) => (byMonth.has(m) ? `${g.x(i)},${g.y(byMonth.get(m) as number)}` : null))
    .filter(Boolean)
    .map((p, i) => `${i ? 'L' : 'M'}${p}`)
    .join(' ')
}

function Axes({ g }: { g: Geometry }): JSX.Element {
  return (
    <g className="text-[10px]" fill="var(--cat-ink-3)">
      {g.ticks.map(t => (
        <g key={t}>
          <line x1={g.left} x2={W - PAD.right} y1={g.y(t)} y2={g.y(t)} stroke="var(--cat-border)" />
          <text x={g.left - 6} y={g.y(t) + 3} textAnchor="end">
            {formatCount(t)}
          </text>
        </g>
      ))}
      {g.months.map((m, i) =>
        i % 2 === 1 ? (
          <text key={m} x={g.x(i)} y={H - 6} textAnchor="middle">
            {monthLabel(m)}
          </text>
        ) : null,
      )}
    </g>
  )
}

function Tooltip({ rows, metric, hidden, month }: ChartProps & { month: string }): JSX.Element {
  return (
    <div className="pointer-events-none absolute top-2 right-2 rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-3 py-2 text-[12px] shadow-md">
      <div className="mb-1 font-semibold text-[var(--cat-ink)]">{monthYear(month)}</div>
      {rows.map((r, i) => {
        if (hidden.has(r.domain)) return null
        const v = r.history.find(h => h.month === month)?.[metric]
        return (
          <div key={r.domain} className="flex items-center gap-2 text-[var(--cat-ink-2)]">
            <span className="h-2 w-2 rounded-full" style={{ background: seriesColor(i) }} />
            <span className="flex-1">{r.domain}</span>
            <span className="font-medium text-[var(--cat-ink)] tabular-nums">
              {v === undefined ? '—' : formatCount(v)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/** Which month the pointer is over, from its x position on the chart. */
function useHover(g: Geometry): {
  hover: number | null
  onMove: (e: MouseEvent<SVGSVGElement>) => void
  clear: () => void
} {
  const [hover, setHover] = useState<number | null>(null)
  const onMove = (e: MouseEvent<SVGSVGElement>): void => {
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * W
    const span = Math.max(g.months.length - 1, 1)
    const i = Math.round(((x - g.left) / (W - g.left - PAD.right)) * span)
    setHover(Math.min(Math.max(i, 0), g.months.length - 1))
  }
  return { hover, onMove, clear: () => setHover(null) }
}

function Lines({ rows, metric, g, hidden }: ChartProps & { g: Geometry }): JSX.Element {
  return (
    <>
      {rows.map((r, i) =>
        hidden.has(r.domain) ? null : (
          <path
            key={r.domain}
            pathLength={1}
            className="cat-line"
            d={linePath(r, metric, g)}
            fill="none"
            stroke={seriesColor(i)}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ),
      )}
    </>
  )
}

/** Last 12 months of one metric, one line per domain, with a hover readout. */
export function TrendChart({ rows, metric, hidden }: ChartProps): JSX.Element {
  const g = geometry(rows, metric, hidden)
  const { hover, onMove, clear } = useHover(g)
  const name = metric === 'authority' ? 'Authority' : 'Referring domains'
  return (
    <Draw name={`trend-${metric}`} className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        onMouseMove={onMove}
        onMouseLeave={clear}
        role="img"
        aria-label={`${name} over the last 12 months`}
      >
        <Axes g={g} />
        {hover !== null && (
          <line
            x1={g.x(hover)}
            x2={g.x(hover)}
            y1={PAD.top}
            y2={H - PAD.bottom}
            stroke="var(--cat-ink-3)"
            strokeDasharray="3 3"
          />
        )}
        <Lines rows={rows} metric={metric} hidden={hidden} g={g} />
      </svg>
      {hover !== null && g.months[hover] && (
        <Tooltip rows={rows} metric={metric} hidden={hidden} month={g.months[hover]} />
      )}
    </Draw>
  )
}
