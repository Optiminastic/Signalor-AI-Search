import Link from 'next/link'
import type { CSSProperties } from 'react'

import { rings, type Ring } from '@/features/catalyst/components/overview/visibility-rings'
import { pillarColor } from '@/features/catalyst/geo-pillars'
import type { MainPillar } from '@/features/catalyst/pillar-groups'

interface PillarRingsProps {
  pillars: MainPillar[]
  /** The page with this pillar's checks open. */
  hrefFor: (key: string) => string
}

export const VIEW = { left: -12, width: 372, height: 312 }
export const CENTER = { x: 202, y: 156 }
export const FRAME = { outer: 148, width: 15, gap: 7 }
export const LABEL_GAP = 8

/** Each ring starts a moment after the one outside it. */
const RING_DELAY_MS = 45

function RingArc({ ring, index }: { ring: Ring; index: number }): JSX.Element {
  const common = {
    cx: CENTER.x,
    cy: CENTER.y,
    r: ring.radius,
    fill: 'none',
    strokeWidth: FRAME.width,
    // Start at 12 o'clock and run clockwise.
    transform: `rotate(-90 ${CENTER.x} ${CENTER.y})`,
  }
  return (
    <>
      <circle {...common} stroke="var(--cat-hover)" strokeDasharray={ring.track.join(' ')} />
      {ring.value > 0 && (
        <circle
          {...common}
          className="cat-arc"
          style={{ '--cat-delay': `${index * RING_DELAY_MS}ms` } as CSSProperties}
          stroke={ring.color}
          strokeDasharray={ring.arc.join(' ')}
        />
      )}
    </>
  )
}

/** "72", or a dash for a pillar that could not be measured. Never 0 for unmeasured. */
function shown(score: number | null): string {
  return score === null ? '-' : String(Math.round(score))
}

interface RingLabelProps {
  ring: Ring
  score: number | null
  href: string
}

/** The pillar's name and score beside the start of its ring. */
function RingLabel({ ring, score, href }: RingLabelProps): JSX.Element {
  return (
    <Link href={href} className="hidden hover:underline @[330px]:inline">
      <text
        x={CENTER.x - LABEL_GAP}
        y={CENTER.y - ring.radius}
        textAnchor="end"
        dominantBaseline="central"
        className="fill-[var(--cat-ink)] text-[12px]"
      >
        {`${ring.label}, `}
        <tspan className="font-semibold">{shown(score)}</tspan>
      </text>
    </Link>
  )
}

/** The names under the rings, for cards too narrow to fit them inside the chart. */
function NameList({ pillars, hrefFor }: PillarRingsProps): JSX.Element {
  return (
    <ul className="mt-3 flex flex-col text-[12.5px] @[330px]:hidden">
      {pillars.map((p, i) => (
        <li key={p.key}>
          <Link href={hrefFor(p.key)} className="flex items-center gap-2 py-1 hover:underline">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: pillarColor(i) }}
            />
            <span className="min-w-0 flex-1 text-[var(--cat-ink)]">{p.label}</span>
            <span className="font-semibold text-[var(--cat-ink)] tabular-nums">
              {shown(p.score)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** The six pillars as rings, each filled to its 0-100 score; a name opens that pillar's checks. */
export function PillarRings({ pillars, hrefFor }: PillarRingsProps): JSX.Element {
  const drawn = rings(
    pillars.map((p, i) => ({
      key: p.key,
      label: p.label,
      value: p.score ?? 0,
      color: pillarColor(i),
    })),
    FRAME,
  )
  return (
    <div className="@container">
      <svg
        viewBox={`${VIEW.left} 0 ${VIEW.width} ${VIEW.height}`}
        className="mx-auto block w-full max-w-[420px]"
      >
        {drawn.map((ring, i) => (
          <g key={ring.key}>
            <title>
              {pillars[i]?.reason ||
                `${ring.label}: ${shown(pillars[i]?.score ?? null)} out of 100`}
            </title>
            <RingArc ring={ring} index={i} />
            <RingLabel ring={ring} score={pillars[i]?.score ?? null} href={hrefFor(ring.key)} />
          </g>
        ))}
      </svg>
      <NameList pillars={pillars} hrefFor={hrefFor} />
    </div>
  )
}
