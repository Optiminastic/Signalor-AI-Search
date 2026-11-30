import Link from 'next/link'

import { HOME_CONTAINER, HOME_OUTLINE_BUTTON } from '@/features/site/components/home/home-styles'
import { SectionHeading } from '@/features/site/components/home/SectionHeading'
import { ArrowRight } from '@/features/site/components/icons'
import { HOW_IT_WORKS_STEPS } from '@/features/site/lib/landing-how-it-works-content'

/** The four numbered steps, each under a hairline: four across on desktop, two by two on tablets. */
export function HowItWorksSteps(): JSX.Element {
  return (
    <section aria-labelledby="home-how-heading" className={`${HOME_CONTAINER} py-16 sm:py-20`}>
      <SectionHeading
        id="home-how-heading"
        title="From URL to cited, in four steps"
        text="No code and no install. Most brands see their first score in about a minute."
        action={
          <Link href="/tools/url-analyzer" className={HOME_OUTLINE_BUTTON}>
            Start step one
            <ArrowRight className="size-4" />
          </Link>
        }
      />
      <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {HOW_IT_WORKS_STEPS.map(step => (
          <li key={step.n} className="border-border border-t pt-6">
            <span className="text-primary-ink text-[13px] font-semibold tabular-nums">
              {String(step.n).padStart(2, '0')}
            </span>
            <h3 className="text-foreground mt-3 text-[17px] font-semibold">{step.title}</h3>
            <p className="text-muted-foreground mt-2 text-[14px] leading-relaxed">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
