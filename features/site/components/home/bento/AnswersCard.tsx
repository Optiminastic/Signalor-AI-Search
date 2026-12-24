import Image from 'next/image'

import { engineNamed } from '@/features/site/components/home/engines'
import { cn } from '@/lib/utils'

import { AnswerStatusPill } from './AnswerStatusPill'
import { BentoCard } from './BentoCard'
import { SAMPLE_ANSWERS, SAMPLE_PROMPT } from './bento-sample'
import { ExampleTag } from './ExampleTag'

/** One buyer question and what each engine answered about the brand. */
export function AnswersCard(): JSX.Element {
  return (
    <BentoCard
      title="Every answer, on every engine"
      text="The questions your buyers ask, run on the top AI engines, with where you show up and where you don't."
    >
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-[13px]">Tracked prompt</p>
        <ExampleTag />
      </div>
      <p className="bg-muted text-foreground mt-3 rounded-xl px-3.5 py-3 text-[14px] leading-snug font-medium">
        {SAMPLE_PROMPT}
      </p>
      <ul className="mt-4 flex flex-col">
        {SAMPLE_ANSWERS.map((answer, index) => {
          const engine = engineNamed(answer.engine)
          return (
            <li
              key={answer.engine}
              className={cn(
                'flex items-center justify-between gap-3 py-2.5',
                index > 0 && 'border-border border-t',
              )}
            >
              <span className="text-foreground flex items-center gap-2 text-[13.5px] font-medium">
                {engine && (
                  <Image
                    src={engine.logo}
                    alt=""
                    width={18}
                    height={18}
                    className={cn('size-[18px]', engine.invertInDark && 'dark:invert')}
                  />
                )}
                {answer.engine}
              </span>
              <AnswerStatusPill answer={answer} />
            </li>
          )
        })}
      </ul>
    </BentoCard>
  )
}
