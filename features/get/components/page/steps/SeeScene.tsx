import Image from 'next/image'

import { ExampleTag } from '@/features/site/components/home/bento/ExampleTag'
import { ENGINES } from '@/features/site/components/home/engines'
import { Check } from '@/lib/icons'

import { NAMED } from './scene-data'
import { SceneCard } from './SceneCard'

const NAMED_COUNT = NAMED.reduce((sum, row) => sum + row.engines.length, 0)
const ANSWER_COUNT = NAMED.length * ENGINES.length

function EngineHeads(): JSX.Element {
  return (
    <tr>
      <th scope="col" className="sr-only">
        Question
      </th>
      {ENGINES.map(engine => (
        <th key={engine.name} scope="col" className="w-9 pb-3 font-medium @lg:w-12 @3xl:w-24">
          <span className="flex flex-col items-center gap-1.5">
            <Image src={engine.logo} alt="" width={20} height={20} className="size-5" />
            <span className="text-muted-foreground sr-only text-[12px] @3xl:not-sr-only">
              {engine.name}
            </span>
          </span>
        </th>
      ))}
    </tr>
  )
}

function Mark({ named }: { named: boolean }): JSX.Element {
  return named ? (
    <span className="bg-primary-strong mx-auto grid size-7 place-items-center rounded-lg text-white">
      <Check size={15} />
      <span className="sr-only">Names you</span>
    </span>
  ) : (
    <span className="bg-muted mx-auto grid size-7 place-items-center rounded-lg">
      <span aria-hidden className="bg-foreground/25 h-[1.5px] w-2.5 rounded-full" />
      <span className="sr-only">Names someone else</span>
    </span>
  )
}

/** Step 2: every question against every engine, and where the brand is named. */
export function SeeScene(): JSX.Element {
  return (
    <SceneCard title="Who names Northwind" aside={<ExampleTag />} className="w-full">
      <table className="mt-4 w-full table-fixed text-[14px]">
        <thead>
          <EngineHeads />
        </thead>
        <tbody>
          {NAMED.map(row => (
            <tr key={row.question} className="border-border border-t">
              <th
                scope="row"
                className="text-foreground py-3 pr-3 text-left text-[13px] leading-snug font-normal @lg:text-[14px]"
              >
                {row.question}
              </th>
              {ENGINES.map(engine => (
                <td key={engine.name} className="py-3 text-center">
                  <Mark named={row.engines.includes(engine.name)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-border text-muted-foreground border-t pt-4 text-[13.5px]">
        <span className="text-foreground font-semibold tabular-nums">
          Named in {NAMED_COUNT} of {ANSWER_COUNT} answers.
        </span>{' '}
        Nobody names you on price, so start there.
      </p>
    </SceneCard>
  )
}
