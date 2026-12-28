import { AdLink } from '@/features/site/components/analytics/ad-link'

import {
  STEPS_EYEBROW,
  STEPS_HEADING,
  TRY_STEPS,
  type TryStep,
} from '@/features/site/components/campaign/try-content'
import { VisualStage } from '@/features/site/components/campaign/visuals/VisualStage'
import { HOME_CONTAINER, HOME_PRIMARY_BUTTON } from '@/features/site/components/home/home-styles'
import { ArrowRight } from '@/features/site/components/icons'

interface StepRowProps {
  step: TryStep
  number: number
  last: boolean
}

function StepRow({ step, number, last }: StepRowProps): JSX.Element {
  const { Piece, label } = step.visual
  const flip = number % 2 === 0
  return (
    <li className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 md:grid-cols-2 md:gap-14">
      <div className={flip ? 'md:order-2' : undefined}>
        <p className="text-muted-foreground text-[13px] font-medium tabular-nums">Step {number}</p>
        <h3 className="text-foreground mt-2 text-3xl leading-[1.15] font-medium tracking-tight text-balance sm:text-4xl">
          {step.title}
        </h3>
        <p className="text-muted-foreground mt-4 max-w-md text-[15px] leading-relaxed">
          {step.text}
        </p>
        {last && (
          <AdLink href="/sign-up" className={`${HOME_PRIMARY_BUTTON} mt-6`}>
            Create a free account
            <ArrowRight className="size-4" />
          </AdLink>
        )}
      </div>
      <VisualStage label={label}>
        <Piece />
      </VisualStage>
    </li>
  )
}

/** Three steps from signing up to the fix list, text and picture alternating sides. */
export function HowItWorks(): JSX.Element {
  return (
    <section aria-labelledby="try-steps-heading" className={`${HOME_CONTAINER} pb-14 sm:pb-20`}>
      <p className="text-primary-ink text-[12px] font-semibold tracking-[0.18em] uppercase">
        {STEPS_EYEBROW}
      </p>
      <h2
        id="try-steps-heading"
        className="text-foreground mt-3 max-w-2xl text-3xl leading-[1.15] font-medium tracking-tight text-balance sm:text-[2.6rem]"
      >
        {STEPS_HEADING}
      </h2>
      <ol className="mt-12 flex flex-col gap-16 sm:gap-20">
        {TRY_STEPS.map((step, i) => (
          <StepRow key={step.title} step={step} number={i + 1} last={i === TRY_STEPS.length - 1} />
        ))}
      </ol>
    </section>
  )
}
