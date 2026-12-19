import Link from 'next/link'

import { HOME_CONTAINER, HOME_OUTLINE_BUTTON } from '@/features/site/components/home/home-styles'
import { SectionHeading } from '@/features/site/components/home/SectionHeading'
import { ArrowRight } from '@/features/site/components/icons'

import { AnswersCard } from './AnswersCard'
import { FixPrCard } from './FixPrCard'
import { ScoreCard } from './ScoreCard'
import { ShareCard } from './ShareCard'
import { Reveal } from '@/features/site/components/motion/reveal'

/** What Signalor does, as four pieces of the product: two tall cards and a stacked pair. */
export function BentoGrid(): JSX.Element {
  return (
    <section aria-labelledby="home-bento-heading" className={`${HOME_CONTAINER} py-20 sm:py-28`}>
      <SectionHeading
        id="home-bento-heading"
        title="Built to get your brand named in AI answers"
        text="Measure where you stand, see who AI recommends instead, and ship the fixes."
        action={
          <Link href="/ai-visibility" className={HOME_OUTLINE_BUTTON}>
            Explore all features
            <ArrowRight className="size-4" />
          </Link>
        }
      />
      <Reveal>
        <ul className="mt-12 grid gap-4 md:grid-cols-2">
          <ScoreCard />
          <AnswersCard />
          <ShareCard />
          <FixPrCard />
        </ul>
      </Reveal>
    </section>
  )
}
