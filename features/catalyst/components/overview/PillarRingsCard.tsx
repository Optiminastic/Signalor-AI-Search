'use client'

import Link from 'next/link'

import { AiReadinessSection } from '@/features/catalyst/components/overview/AiReadinessSection'
import { rings, type Ring } from '@/features/catalyst/components/overview/visibility-rings'
import { overviewColor } from '@/features/catalyst/constants'
import type { PillarScore } from '@/features/catalyst/overview-site-audit'
import { useBrandPath } from '@/hooks/useBrandPath'

interface PillarRingsCardProps {
  pillars: PillarScore[]
  /** Analyses still needed before the per-analysis competitor chart takes this place. */
  analysesToChart: number
  /** For AI readiness under the rings. */
  slug?: string
}

const SIZE = 320
const CENTER = SIZE / 2
/** Room left of the rings so the longest label ("AI visibility, 100") is never cut off. */
const LABEL_MARGIN = 24
const FRAME = { outer: 150, width: 18, gap: 6 }
const LABEL_GAP = 10

function RingArc({ ring }: { ring: Ring }): JSX.Element {
  const common = {
    cx: CENTER,
    cy: CENTER,
    r: ring.radius,
    fill: 'none',
    strokeWidth: FRAME.width,
    // Start at 12 o'clock and run clockwise.
    transform: `rotate(-90 ${CENTER} ${CENTER})`,
  }
  return (
    <g>
      <circle {...common} stroke="var(--cat-hover)" strokeDasharray={ring.track.join(' ')} />
      <circle {...common} stroke={ring.color} strokeDasharray={ring.arc.join(' ')}>
        <title>{`${ring.label}: ${ring.value}/100`}</title>
      </circle>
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

function Heading({ analysesToChart }: { analysesToChart: number }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2
          id="overview-pillars-heading"
          className="text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          GEO pillars
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          How your site scores on each pillar, 0 to 100, in your latest analysis. The competitor
          trend appears after {analysesToChart} more{' '}
          {analysesToChart === 1 ? 'analysis' : 'analyses'}.
        </p>
      </div>
      <Link
        href={`${brandPath('visibility')}?tab=website&view=crawlers`}
        className="shrink-0 text-[12px] font-medium text-[var(--cat-ink)] hover:underline"
      >
        View all
      </Link>
    </div>
  )
}

/** The GEO pillars from the latest analysis, each a ring filled to its 0-100 score. */
export function PillarRingsCard({
  pillars,
  analysesToChart,
  slug,
}: PillarRingsCardProps): JSX.Element {
  const drawn = rings(
    pillars.map((p, i) => ({
      key: p.key,
      label: p.label,
      value: p.value,
      color: overviewColor(i),
    })),
    FRAME,
  )
  return (
    <section
      aria-labelledby="overview-pillars-heading"
      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Heading analysesToChart={analysesToChart} />
      <svg
        viewBox={`${-LABEL_MARGIN} 0 ${SIZE + LABEL_MARGIN} ${SIZE}`}
        role="img"
        aria-label="GEO pillar scores as rings"
        className="mx-auto w-full max-w-[260px]"
      >
        {drawn.map(r => (
          <RingArc key={r.key} ring={r} />
        ))}
      </svg>
      <AiReadinessSection slug={slug} />
    </section>
  )
}
