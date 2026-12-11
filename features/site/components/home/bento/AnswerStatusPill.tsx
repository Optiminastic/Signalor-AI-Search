import { cn } from '@/lib/utils'

import type { AnswerStatus, EngineAnswer } from './bento-sample'

const LABEL: Record<AnswerStatus, string> = {
  named: 'Named',
  cited: 'Cited as a source',
  missing: 'Not mentioned',
}

const TONE: Record<AnswerStatus, string> = {
  named: 'bg-success/10 text-success',
  cited: 'bg-info/10 text-info',
  missing: 'bg-muted text-muted-foreground',
}

/** Whether one engine's answer names the brand: a status colour only because it carries that meaning. */
export function AnswerStatusPill({ answer }: { answer: EngineAnswer }): JSX.Element {
  const position = answer.position ? ` #${answer.position}` : ''
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap',
        TONE[answer.status],
      )}
    >
      {LABEL[answer.status]}
      {position}
    </span>
  )
}
