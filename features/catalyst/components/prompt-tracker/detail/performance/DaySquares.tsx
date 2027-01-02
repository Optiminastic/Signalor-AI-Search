import { shortDate } from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import { drawDelay } from '@/features/catalyst/draw'
import type { DayAnswer } from '@/features/catalyst/prompt-performance'
import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'

interface DaySquaresProps {
  /** Oldest first. */
  days: DayAnswer[]
  color: string
  isYes: (result: PromptEngineResult) => boolean
}

function describe({ time, result }: DayAnswer, isYes: DaySquaresProps['isYes']): string {
  const said = result && isYes(result) ? 'yes' : 'no'
  return `${shortDate(time)}: ${result ? said : 'no response'}`
}

/** One square per day, from two days on: coloured for yes, grey for no, outlined when there was no answer. */
export function DaySquares({ days, color, isYes }: DaySquaresProps): JSX.Element | null {
  // One square says nothing the count beside it doesn't.
  if (days.length < 2) return null
  return (
    <span className="flex gap-[3px]" aria-hidden>
      {days.map((day, i) => {
        const yes = day.result && isYes(day.result)
        return (
          <span
            key={day.key}
            title={describe(day, isYes)}
            className={`h-2.5 w-2.5 rounded-[3px] ${yes ? 'cat-tick' : ''} ${day.result ? 'bg-[var(--cat-track)]' : 'border border-dashed border-[var(--cat-ink-3)]'}`}
            style={yes ? { ...drawDelay(i * 70), backgroundColor: color } : undefined}
          />
        )
      })}
    </span>
  )
}
