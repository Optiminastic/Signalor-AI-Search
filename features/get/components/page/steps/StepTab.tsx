import { cn } from '@/lib/utils'

import type { Tour } from '../../../hooks/useTour'
import type { GetStep, StepId } from '../../../steps'

interface StepTabProps {
  step: GetStep
  number: number
  tour: Tour<StepId>
  /** An earlier step than the open one: its stretch of the line stays filled. */
  passed: boolean
}

/** The step's stretch of the line. It fills while the step is open, then the next one opens. */
function StepLine({
  tour,
  open,
  passed,
}: Omit<StepTabProps, 'step' | 'number'> & { open: boolean }): JSX.Element {
  const filling = open && tour.auto
  return (
    <span aria-hidden className="bg-border absolute inset-x-0 top-0 h-[2px] overflow-hidden">
      {(passed || open) && (
        <span
          key={filling ? 'filling' : 'still'}
          onAnimationEnd={filling ? tour.advance : undefined}
          className={cn(
            'bg-primary absolute inset-0 origin-left',
            filling && 'animate-showcase-fill motion-reduce:animate-none',
            filling && !tour.running && '[animation-play-state:paused]',
          )}
        />
      )}
    </span>
  )
}

/**
 * One step on the rail. Wide screens show every step's text; phones fold the closed ones
 * shut but keep them in the page, so search engines still get all four.
 */
export function StepTab({ step, number, tour, passed }: StepTabProps): JSX.Element {
  const open = tour.active === step.id
  return (
    <li className="group relative px-5 py-5 sm:px-6 lg:py-7">
      <StepLine tour={tour} open={open} passed={passed} />
      <h3 className="flex items-center gap-3">
        <span
          aria-hidden
          className={cn(
            'grid size-7 shrink-0 place-items-center rounded-lg text-[13px] font-semibold tabular-nums transition-colors',
            open ? 'bg-primary-strong text-white' : 'bg-muted text-muted-foreground',
          )}
        >
          {number}
        </span>
        <button
          type="button"
          aria-pressed={open}
          onClick={() => tour.pick(step.id)}
          className={cn(
            'focus-visible:after:outline-foreground text-left text-[17px] font-semibold tracking-tight transition-colors outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2',
            open ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground',
          )}
        >
          {step.title}
        </button>
      </h3>
      <div
        className={cn(
          'grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none lg:grid-rows-[1fr]',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <p className="text-muted-foreground overflow-hidden text-[14.5px] leading-relaxed text-pretty">
          <span className="block pt-3">{step.text}</span>
        </p>
      </div>
    </li>
  )
}
