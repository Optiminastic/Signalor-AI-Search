import type { KindRow } from '@/features/catalyst/competitor-analysis'
import { drawDelay } from '@/features/catalyst/draw'

const SIZE = 148
const RADIUS = 58
const STROKE = 18
const LENGTH = 2 * Math.PI * RADIUS
/** The ring is drawn as one sweep. */
const SWEEP_MS = 800
/** Space between two slices, px. */
const GAP = 3
/** Shades of the competitor's blue, dark to light, by rank. */
const SHADES = ['#1f4fa8', '#2f6bd8', '#6f9fe8', '#a3c2f2', '#8a8a92', '#c4c4ca']

function shade(index: number): string {
  return SHADES[index] ?? '#c4c4ca'
}

function Ring({ rows, total }: { rows: KindRow[]; total: number }): JSX.Element {
  const starts = rows.map((_, i) =>
    rows.slice(0, i).reduce((sum, r) => sum + (r.citations / total) * LENGTH, 0),
  )
  const gap = rows.length > 1 ? GAP : 0
  return (
    <svg width={SIZE} height={SIZE} aria-hidden className="shrink-0">
      {rows.map((r, i) => {
        const size = Math.max(1, (r.citations / total) * LENGTH - gap)
        return (
          <circle
            key={r.kind}
            className="cat-arc cat-arc-sweep"
            style={drawDelay(((starts[i] ?? 0) / LENGTH) * SWEEP_MS, (size / LENGTH) * SWEEP_MS)}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={shade(i)}
            strokeWidth={STROKE}
            strokeDasharray={`${size} ${LENGTH - size}`}
            strokeDashoffset={-(starts[i] ?? 0)}
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        )
      })}
      <g textAnchor="middle">
        <text x={SIZE / 2} y={SIZE / 2 + 3} fontSize={22} fontWeight={700} fill="var(--cat-ink)">
          {total}
        </text>
        <text x={SIZE / 2} y={SIZE / 2 + 20} fontSize={11.5} fill="var(--cat-ink-3)">
          {total === 1 ? 'citation' : 'citations'}
        </text>
      </g>
    </svg>
  )
}

/** The competitor's citations by kind of page. */
export function KindDonut({ rows }: { rows: KindRow[] }): JSX.Element {
  const total = rows.reduce((sum, r) => sum + r.citations, 0)
  return (
    <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
      <Ring rows={rows} total={total} />
      <ul className="min-w-[170px] flex-1 space-y-2.5 text-[12.5px] text-[var(--cat-ink)]">
        {rows.map((r, i) => (
          <li key={r.kind} className="flex items-center gap-2.5">
            <span className="size-2 shrink-0 rounded-full" style={{ background: shade(i) }} />
            <span className="min-w-0 flex-1">{r.label}</span>
            <b className="font-semibold tabular-nums">{r.citations}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}
