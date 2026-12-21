import type { CSSProperties } from 'react'

import { rings } from '@/features/catalyst/components/overview/visibility-rings'
import { overviewColor } from '@/features/catalyst/constants'

/** The six GEO pillars. Fill levels are illustrative only: no numbers are shown. */
const PILLARS = [
  { key: 'content', label: 'Content', value: 78 },
  { key: 'schema', label: 'Schema', value: 62 },
  { key: 'eeat', label: 'E-E-A-T', value: 70 },
  { key: 'technical', label: 'Technical', value: 85 },
  { key: 'entity', label: 'Entity', value: 55 },
  { key: 'ai_visibility', label: 'AI visibility', value: 66 },
]
const SIZE = 160
const CENTER = SIZE / 2
const FRAME = { outer: 74, width: 8, gap: 3 }
const RING_STAGGER_S = 0.35

/** Scoring: the six pillar rings fill one after another, as on the Overview. */
export function ScoringScene(): JSX.Element {
  const drawn = rings(
    PILLARS.map((p, i) => ({
      key: p.key,
      label: p.label,
      value: p.value,
      color: overviewColor(i),
    })),
    FRAME,
  )
  return (
    <div className="flex items-center gap-5">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-[140px] w-[140px]" aria-hidden="true">
        {drawn.map((r, i) => {
          const common = {
            cx: CENTER,
            cy: CENTER,
            r: r.radius,
            fill: 'none',
            strokeWidth: FRAME.width,
            transform: `rotate(-90 ${CENTER} ${CENTER})`,
          }
          const fill = {
            '--story-arc': `${r.arc[0]}`,
            '--story-delay': `${i * RING_STAGGER_S}s`,
          } as CSSProperties
          return (
            <g key={r.key}>
              <circle
                {...common}
                className="stroke-neutral-200"
                strokeDasharray={r.track.join(' ')}
              />
              <circle
                {...common}
                className="story-ring"
                stroke={r.color}
                strokeDasharray={r.arc.join(' ')}
                style={fill}
              />
            </g>
          )
        })}
      </svg>
      <ul className="flex flex-col gap-1">
        {PILLARS.map((p, i) => (
          <li key={p.key} className="flex items-center gap-2 text-[12px] text-neutral-500">
            <span className="h-2 w-2 rounded-full" style={{ background: overviewColor(i) }} />
            {p.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
