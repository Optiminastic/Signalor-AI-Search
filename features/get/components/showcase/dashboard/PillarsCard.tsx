import { rings, type Ring } from '@/features/catalyst/components/overview/visibility-rings'
import { overviewColor } from '@/features/catalyst/constants'

import { SAMPLE_PILLARS } from './dashboard-data'

/* The dashboard card's own measurements, so the rings come out the same. */
const SIZE = 320
const CENTER = SIZE / 2
const LABEL_MARGIN = 24
const FRAME = { outer: 150, width: 18, gap: 6 }
const LABEL_GAP = 10

const DRAWN = rings(
  SAMPLE_PILLARS.map((pillar, index) => ({ ...pillar, color: overviewColor(index) })),
  FRAME,
)

/** One pillar: a grey track, the score drawn over it from 12 o'clock, and its name and score. */
function RingArc({ ring }: { ring: Ring }): JSX.Element {
  const circle = {
    cx: CENTER,
    cy: CENTER,
    r: ring.radius,
    fill: 'none',
    strokeWidth: FRAME.width,
    transform: `rotate(-90 ${CENTER} ${CENTER})`,
  }
  return (
    <g>
      <circle {...circle} stroke="var(--cat-hover)" strokeDasharray={ring.track.join(' ')} />
      <circle {...circle} stroke={ring.color} strokeDasharray={ring.arc.join(' ')} />
      <text
        x={CENTER - LABEL_GAP}
        y={CENTER - ring.radius}
        textAnchor="end"
        dominantBaseline="middle"
        className="fill-[var(--cat-ink)] text-[15px]"
      >
        {`${ring.label}, ${ring.value}`}
      </text>
    </g>
  )
}

/**
 * The GEO pillars as the dashboard draws them: one ring per pillar. The dashboard's
 * own card also loads live audit data under the rings, which a public page has none
 * of, so this draws the rings alone from the sample scores.
 */
export function PillarsCard(): JSX.Element {
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[15px] font-semibold text-[var(--cat-ink)]">GEO pillars</p>
          <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
            How your site scores on each pillar, 0 to 100, in your latest analysis.
          </p>
        </div>
        <span className="shrink-0 text-[12px] font-medium text-[var(--cat-ink)]">View all</span>
      </div>
      <svg
        viewBox={`${-LABEL_MARGIN} 0 ${SIZE + LABEL_MARGIN} ${SIZE}`}
        aria-hidden
        className="mx-auto my-auto w-full max-w-[260px]"
      >
        {DRAWN.map(ring => (
          <RingArc key={ring.key} ring={ring} />
        ))}
      </svg>
    </div>
  )
}
