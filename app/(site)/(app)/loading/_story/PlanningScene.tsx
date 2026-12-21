import type { CSSProperties } from 'react'

import { NEG, YELLOW } from '@/features/catalyst/constants'
import { Check } from '@/lib/icons'

/** Mock actions, worst first, as the plan orders them (title widths in percent). */
const ACTIONS = [
  { priority: 'High', color: NEG, width: 72 },
  { priority: 'Medium', color: YELLOW, width: 58 },
  { priority: 'Low', color: undefined, width: 64 },
]
const CARD_STAGGER_S = 0.4

/** Planning: actions slide in and stack into a plan, worst first, then a check. */
export function PlanningScene(): JSX.Element {
  return (
    <div className="flex w-[280px] flex-col gap-2">
      {ACTIONS.map((a, i) => (
        <div
          key={a.priority}
          className="story-slide flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-2"
          style={{ '--story-delay': `${i * CARD_STAGGER_S}s` } as CSSProperties}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${a.color ? '' : 'bg-neutral-300'}`}
            style={a.color ? { background: a.color } : undefined}
          />
          <span
            className="block h-1.5 rounded-sm bg-neutral-200"
            style={{ width: `${a.width}%` }}
          />
          <span className="ml-auto text-[10.5px] text-neutral-400">{a.priority}</span>
        </div>
      ))}
      <span
        className="story-pop bg-primary/10 text-primary-ink mx-auto mt-1 grid h-7 w-7 place-items-center rounded-full"
        style={{ '--story-delay': `${ACTIONS.length * CARD_STAGGER_S}s` } as CSSProperties}
      >
        <Check className="h-4 w-4" strokeWidth={2.6} />
      </span>
    </div>
  )
}
