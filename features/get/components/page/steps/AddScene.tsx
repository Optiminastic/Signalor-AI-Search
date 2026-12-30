import { ExampleTag } from '@/features/site/components/home/bento/ExampleTag'
import { Check, Globe } from '@/lib/icons'

import { MARKET, QUESTIONS, QUESTIONS_MORE, SITE } from './scene-data'
import { SceneCard } from './SceneCard'
import { SceneWire } from './SceneWire'

function Questions(): JSX.Element {
  return (
    <SceneCard title="Questions your buyers ask">
      <ul className="mt-3 flex flex-col gap-1.5">
        {QUESTIONS.map(question => (
          <li
            key={question}
            className="bg-muted text-foreground rounded-lg px-3 py-2.5 text-[13.5px] leading-snug"
          >
            {question}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-3 text-[13px]">{QUESTIONS_MORE}</p>
    </SceneCard>
  )
}

/** Step 1: an address goes in, the market and its questions come out. */
export function AddScene(): JSX.Element {
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] @[860px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1.25fr)]">
      <SceneCard title="Your website" aside={<ExampleTag />} className="@[860px]:self-center">
        <p className="border-primary/50 text-foreground mt-3 flex h-11 items-center gap-2.5 rounded-lg border px-3 text-[14.5px]">
          <Globe size={17} className="text-muted-foreground shrink-0" />
          {SITE.address}
        </p>
        <p className="text-success mt-3 flex items-center gap-1.5 text-[13px]">
          <Check size={15} />
          {SITE.read}
        </p>
      </SceneCard>
      <SceneWire />
      <SceneCard title="Your market" className="@[860px]:self-center">
        <dl className="divide-border mt-2 divide-y">
          {MARKET.map(row => (
            <div key={row.label} className="py-2.5 last:pb-0">
              <dt className="text-muted-foreground text-[12.5px]">{row.label}</dt>
              <dd className="text-foreground text-[14px]">{row.value}</dd>
            </div>
          ))}
        </dl>
      </SceneCard>
      <SceneWire />
      <Questions />
    </div>
  )
}
