'use client'

import { pillarColor } from '@/features/catalyst/geo-pillars'
import type { MainPillar } from '@/features/catalyst/pillar-groups'

const SIZE = 64
const STROKE = 9
const RADIUS = (SIZE - STROKE) / 2
const ROUND = 2 * Math.PI * RADIUS

function Ring({ score, color }: { score: number | null; color: string }): JSX.Element {
  const common = {
    cx: SIZE / 2,
    cy: SIZE / 2,
    r: RADIUS,
    fill: 'none',
    strokeWidth: STROKE,
    transform: `rotate(-90 ${SIZE / 2} ${SIZE / 2})`,
  }
  return (
    <span className="relative grid place-items-center">
      <svg width={SIZE} height={SIZE} aria-hidden>
        <circle {...common} stroke="var(--cat-hover)" />
        {score !== null && score > 0 && (
          <circle
            {...common}
            stroke={color}
            strokeDasharray={`${(ROUND * score) / 100} ${ROUND}`}
          />
        )}
      </svg>
      <span className="absolute text-[18px] font-semibold tabular-nums">
        {score === null ? '-' : Math.round(score)}
      </span>
    </span>
  )
}

interface PhonePillarPickerProps {
  pillars: MainPillar[]
  current: string
  onPick: (key: string) => void
}

/** The six pillars side by side: swipe for more, tap one to read its checks. */
export function PhonePillarPicker(props: PhonePillarPickerProps): JSX.Element {
  const { pillars, current, onPick } = props
  return (
    <div
      role="group"
      aria-label="GEO pillars"
      className="flex snap-x scroll-px-3.5 gap-2.5 overflow-x-auto px-3.5 pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {pillars.map((p, i) => {
        const on = p.key === current
        return (
          <button
            key={p.key}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(p.key)}
            // Opened from a pillar on the dashboard: bring that one into view.
            ref={el => {
              if (el && on) el.parentElement?.scrollTo({ left: el.offsetLeft - 14 })
            }}
            className="flex w-[118px] shrink-0 snap-start flex-col items-center gap-2 rounded-[20px] border-2 bg-[var(--cat-card)] px-2 pt-3.5 pb-3 text-center"
            style={{ borderColor: on ? pillarColor(i) : 'var(--cat-card-border)' }}
          >
            <Ring score={p.score} color={pillarColor(i)} />
            <span className="grid min-h-[34px] place-items-center text-[13.5px] leading-tight font-medium">
              {p.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
