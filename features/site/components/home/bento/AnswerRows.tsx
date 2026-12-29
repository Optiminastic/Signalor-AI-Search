import Image from 'next/image'

import { engineNamed } from '@/features/site/components/home/engines'
import { cn } from '@/lib/utils'

import { AnswerStatusPill } from './AnswerStatusPill'
import { SAMPLE_ANSWERS } from './bento-sample'

/** One line per engine: its logo, and whether its answer names the brand. */
export function AnswerRows(): JSX.Element {
  return (
    <ul className="flex flex-col justify-between">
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
  )
}
