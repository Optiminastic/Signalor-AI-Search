'use client'

import { useState, type ReactNode } from 'react'

import { formatValue, type BarUnit } from '@/features/admin/lib/format'
import type { SeriesPoint } from '@/features/admin/lib/types'

const H = 120
const GAP = 2

export type { BarUnit }

type Props = {
  data: SeriesPoint[]
  unit: BarUnit
  label: string
  /** Readout caption when nothing is hovered. Defaults to "Last N days". */
  period?: string
  /** How to name one bar: a day ("4 Dec") or a month ("Dec 2026"). */
  xKind?: 'day' | 'month'
  /** What the readout shows with nothing hovered: the window total, or the latest bar (for levels like MRR). */
  summary?: 'total' | 'latest'
  height?: number
}

function xLabel(iso: string, kind: 'day' | 'month'): string {
  const date = new Date(kind === 'month' && iso.length === 7 ? `${iso}-01T00:00:00Z` : iso)
  return kind === 'month'
    ? date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

/** Single-series bars (inline SVG, per design.md: no chart library).
 *  Brand red, recessive baseline, per-bar hover/focus readout, table fallback for AT. */
export function DailyBars({
  data,
  unit,
  label,
  period,
  xKind = 'day',
  summary = 'total',
  height = H,
}: Props): ReactNode {
  const [active, setActive] = useState<number | null>(null)
  const max = Math.max(...data.map(d => d.value), unit === 'count' ? 1 : 0.01)
  const total = data.reduce((sum, d) => sum + d.value, 0)
  const latest = data.length ? data[data.length - 1].value : 0
  const point = active === null ? null : data[active]
  const caption = period ?? `Last ${data.length} ${xKind === 'month' ? 'months' : 'days'}`
  const w = 10
  return (
    <div>
      <div className="text-ink-3 mb-1 flex items-baseline justify-between gap-2 text-[12px]">
        <span>
          {point
            ? xLabel(point.date, xKind)
            : summary === 'latest'
              ? `${caption} · latest`
              : caption}
        </span>
        <span className="text-ink font-semibold tabular-nums">
          {formatValue(point ? point.value : summary === 'latest' ? latest : total, unit)}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${data.length * w} ${height}`}
        preserveAspectRatio="none"
        className="w-full"
        style={{ height }}
        aria-hidden="true"
      >
        <line
          x1="0"
          x2={data.length * w}
          y1={height - 0.5}
          y2={height - 0.5}
          stroke="var(--cat-grid)"
          strokeWidth="1"
        />
        {data.map((d, i) => {
          const h = d.value > 0 ? Math.max(2, (d.value / max) * (height - 6)) : 0
          return (
            <g key={d.date} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
              <rect x={i * w} y={0} width={w} height={height} fill="transparent" />
              <rect
                x={i * w + GAP / 2}
                y={height - h}
                width={w - GAP}
                height={h}
                rx={1.5}
                fill="var(--primary)"
                opacity={active === null || active === i ? 1 : 0.45}
              />
            </g>
          )
        })}
      </svg>
      <div className="text-ink-3 mt-1 flex justify-between text-[10px]">
        <span>{data.length ? xLabel(data[0].date, xKind) : ''}</span>
        <span>{data.length ? xLabel(data[data.length - 1].date, xKind) : ''}</span>
      </div>
      {/* A table ignores the 1px box sr-only relies on, so the wrapper is what stays hidden. */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <tbody>
            {data.map(d => (
              <tr key={d.date}>
                <th scope="row">{d.date}</th>
                <td>{formatValue(d.value, unit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
