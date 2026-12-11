import { HomeTickBar } from '@/features/site/components/home/HomeTickBar'

import { BentoCard } from './BentoCard'
import { SAMPLE_BRAND, SAMPLE_PILLARS, SAMPLE_SCORE } from './bento-sample'
import { ExampleTag } from './ExampleTag'

/** The score with its six pillars, each on a tick meter. */
export function ScoreCard(): JSX.Element {
  return (
    <BentoCard
      title="A score you can act on"
      text="Six pillars, 0 to 100, each with the fixes that move it most."
    >
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-[13px]">{SAMPLE_BRAND}'s AI visibility score</p>
        <ExampleTag />
      </div>
      <p className="text-foreground mt-3 text-5xl font-semibold tracking-tight tabular-nums">
        {SAMPLE_SCORE}
        <span className="text-muted-foreground text-xl font-medium">/100</span>
      </p>
      <ul className="border-border mt-6 flex flex-col gap-3 border-t pt-5">
        {SAMPLE_PILLARS.map(pillar => (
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
    </BentoCard>
  )
}
