import Image from 'next/image'

import {
  SAMPLE_FIXES,
  SAMPLE_STATS,
} from '@/features/site/components/campaign/visuals/visual-sample'
import { VisualCard } from '@/features/site/components/campaign/visuals/VisualCard'
import { ENGINES } from '@/features/site/components/home/engines'
import { cn } from '@/lib/utils'

function Checked(): JSX.Element {
  return (
    <p className="text-muted-foreground mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px]">
      <span className="flex shrink-0 items-center gap-1.5">
        {ENGINES.map(engine => (
          <Image
            key={engine.name}
            src={engine.logo}
            alt=""
            width={16}
            height={16}
            className={cn('size-4', engine.invertInDark && 'dark:invert')}
          />
        ))}
      </span>
      Checked {ENGINES.length} engines
    </p>
  )
}

function Stats(): JSX.Element {
  return (
    <ul className="divide-border border-border mt-4 grid grid-cols-3 divide-x rounded-xl border">
      {SAMPLE_STATS.map(stat => (
        <li key={stat.label} className="flex flex-col justify-between p-2.5 @xs:p-3">
          <p className="text-muted-foreground text-[11.5px] leading-tight">{stat.label}</p>
          <p className="text-foreground mt-1.5 text-xl font-semibold tracking-tight tabular-nums">
            {stat.value}{' '}
            <span className="text-success block text-[12px] font-medium tracking-normal @xs:inline">
              {stat.change}
            </span>
          </p>
        </li>
      ))}
    </ul>
  )
}

function DraftToApprove(): JSX.Element | null {
  const fix = SAMPLE_FIXES[0]
  if (!fix) return null
  return (
    <div className="border-border mt-3 flex flex-col gap-3 rounded-xl border p-3 @xs:flex-row @xs:items-center @xs:justify-between">
      <div className="min-w-0">
        <p className="text-foreground text-[13.5px] leading-snug font-medium">{fix.title}</p>
        <p className="text-muted-foreground mt-0.5 text-[12.5px]">Drafted, waiting for you</p>
      </div>
      <span className="bg-foreground text-background shrink-0 rounded-lg px-3 py-1.5 text-center text-[12.5px] font-semibold">
        Approve
      </span>
    </div>
  )
}

/** The Agent answering "how visible are we", with the figures and a fix to approve. */
export function AgentVisual(): JSX.Element {
  return (
    <VisualCard
      title={
        <span className="text-foreground flex items-center gap-2 font-semibold">
          <Image src="/icon.svg" alt="" width={20} height={20} className="size-5" />
          signalor.ai Agent
        </span>
      }
    >
      <p className="bg-muted text-foreground mt-4 ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm px-3.5 py-2.5 text-[13.5px]">
        How visible are we in AI search?
      </p>
      <Checked />
      <p className="text-foreground mt-2 text-[14px] leading-relaxed">
        AI names you in <strong className="font-semibold">62%</strong> of answers, up 8 points. Two
        buyer questions still go to rivals, so I drafted the fixes.
      </p>
      <Stats />
      <DraftToApprove />
    </VisualCard>
  )
}
