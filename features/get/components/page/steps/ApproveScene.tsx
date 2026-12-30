import Image from 'next/image'

import { ExampleTag } from '@/features/site/components/home/bento/ExampleTag'
import { ENGINES } from '@/features/site/components/home/engines'
import { cn } from '@/lib/utils'

import { ApprovePicture } from '../ApprovePicture'

import { NEXT_CHECK } from './scene-data'
import { SceneCard } from './SceneCard'
import { SceneWire } from './SceneWire'

interface CheckRowProps {
  label: string
  named: readonly string[]
}

/** The six engines at one check: the ones that name the brand are lit. */
function CheckRow({ label, named }: CheckRowProps): JSX.Element {
  return (
    <div className="py-3.5 last:pb-0">
      <p className="flex items-baseline justify-between text-[13px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-foreground font-semibold tabular-nums">
          {named.length} of {ENGINES.length}
        </span>
      </p>
      <ul className="mt-2.5 grid grid-cols-6 gap-1.5">
        {ENGINES.map(engine => {
          const lit = named.includes(engine.name)
          return (
            <li
              key={engine.name}
              className={cn(
                'grid h-10 place-items-center rounded-lg border',
                lit ? 'border-primary/50 bg-primary/8' : 'border-border',
              )}
            >
              <Image
                src={engine.logo}
                alt={lit ? `${engine.name} names you` : `${engine.name} does not name you`}
                width={18}
                height={18}
                className={cn('size-[18px]', !lit && 'opacity-35')}
              />
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Step 4: the exact change to approve, and what the next check finds. */
export function ApproveScene(): JSX.Element {
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] items-stretch @[860px]:grid-cols-[minmax(0,1.35fr)_auto_minmax(0,1fr)]">
      <div className="@[860px]:self-center">
        <ApprovePicture />
      </div>
      <SceneWire />
      <SceneCard
        title="“What does a CRM cost?”"
        aside={<ExampleTag />}
        className="@[860px]:self-center"
      >
        <div className="divide-border mt-1 divide-y">
          <CheckRow label="Before" named={NEXT_CHECK.before} />
          <CheckRow label="Next check" named={NEXT_CHECK.after} />
        </div>
      </SceneCard>
    </div>
  )
}
