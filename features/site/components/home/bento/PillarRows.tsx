import { HomeTickBar } from '@/features/site/components/home/HomeTickBar'

import type { PillarScore } from './bento-sample'

/** One line per pillar: its name, a tick meter and the score. */
export function PillarRows({ pillars }: { pillars: readonly PillarScore[] }): JSX.Element {
  return (
    <ul className="flex flex-col gap-3">
      {pillars.map(pillar => (
        <li key={pillar.name} className="flex items-center justify-between gap-3 text-[13px]">
          <span className="text-muted-foreground">{pillar.name}</span>
          <span className="flex items-center gap-3">
            <HomeTickBar value={pillar.score} label={pillar.name} ticks={18} />
            <span className="text-foreground w-6 text-right font-semibold tabular-nums">
              {pillar.score}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
