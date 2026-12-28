import type { CSSProperties } from 'react'

import { DOMAIN_CATEGORIES, type CategoryRow } from '@/features/catalyst/domain-categories'

const SIZE = 180
const STROKE = 30
const R = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * R
/** The ring is drawn as one sweep: each slice starts when the one before it ends. */
const SWEEP_MS = 800
/** A hairline gap between slices, in px along the ring. */
const GAP = 1.5

interface CategoryDonutProps {
  rows: CategoryRow[]
  total: number
}

interface Arc {
  category: CategoryRow['category']
  start: number
  length: number
}

/** Where each category's arc starts on the ring and how long it is. */
export function donutArcs(rows: CategoryRow[], total: number): Arc[] {
  const lengths = rows.map(r => (total > 0 ? (r.citations / total) * CIRCUMFERENCE : 0))
  return rows.map((r, i) => ({
    category: r.category,
    start: lengths.slice(0, i).reduce((sum, l) => sum + l, 0),
    length: lengths[i] ?? 0,
  }))
}

function sweep(start: number, length: number): CSSProperties {
  const ms = (part: number): string => `${Math.round((part / CIRCUMFERENCE) * SWEEP_MS)}ms`
  return { '--cat-delay': ms(start), '--cat-time': ms(length) } as CSSProperties
}

/** The ring: one arc per category, sized by its citations. */
function Arcs({ rows, total }: CategoryDonutProps): JSX.Element {
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full -rotate-90" aria-hidden>
      <circle
        cx={SIZE / 2}
        cy={SIZE / 2}
        r={R}
        fill="none"
        stroke="var(--cat-hover)"
        strokeWidth={STROKE}
      />
      {donutArcs(rows, total).map(({ category, start, length }) => {
        return (
          <circle
            key={category}
            data-arc={category}
            className="cat-arc cat-arc-sweep"
            style={sweep(start, length)}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            fill="none"
            stroke={DOMAIN_CATEGORIES[category].color}
            strokeWidth={STROKE}
            strokeDasharray={`${Math.max(length - GAP, 0.5)} ${CIRCUMFERENCE}`}
            strokeDashoffset={-start}
          />
        )
      })}
    </svg>
  )
}

/** Citations by kind of site: a ring with the total citations in its middle. */
export function CategoryDonut(props: CategoryDonutProps): JSX.Element {
  return (
    <div className="relative mx-auto size-[210px] shrink-0">
      <Arcs {...props} />
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[26px] leading-none font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
          {props.total.toLocaleString()}
        </span>
        <span className="mt-1 text-[12px] text-[var(--cat-ink-3)]">citations</span>
      </div>
    </div>
  )
}
