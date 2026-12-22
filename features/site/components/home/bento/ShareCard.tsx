import { HomeTickBar } from '@/features/site/components/home/HomeTickBar'
import { cn } from '@/lib/utils'

import { BentoCard } from './BentoCard'
import { SAMPLE_SHARE } from './bento-sample'
import { ExampleTag } from './ExampleTag'

/** Share of AI answers next to the competitors AI picks instead. */
export function ShareCard(): JSX.Element {
  const ours = SAMPLE_SHARE.find(row => row.ours)
  return (
    <BentoCard
      dark
      title="See who AI picks instead of you"
      text="Your share of answers next to each rival, engine by engine."
    >
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-white/65">Share of AI answers</p>
        <ExampleTag onDark />
      </div>
      <p className="mt-3 text-5xl font-semibold tracking-tight tabular-nums">{ours?.share ?? 0}%</p>
      <ul className="mt-5 flex flex-col gap-2.5">
        {SAMPLE_SHARE.map(row => (
          <li key={row.brand} className="flex items-center justify-between gap-3 text-[13px]">
            <span className={cn(row.ours ? 'font-semibold text-white' : 'text-white/65')}>
              {row.brand}
            </span>
            <span className="flex items-center gap-3">
              <HomeTickBar
                value={row.share}
                label={`${row.brand} share of answers`}
                ticks={16}
                onDark
              />
              <span className="w-8 text-right font-semibold tabular-nums">{row.share}%</span>
            </span>
          </li>
        ))}
      </ul>
    </BentoCard>
  )
}
