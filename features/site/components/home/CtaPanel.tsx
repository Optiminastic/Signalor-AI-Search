import Link from 'next/link'

import { HOME_MEDIA } from '@/features/site/components/home/home-media'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { LoopVideo } from '@/features/site/components/home/LoopVideo'
import { MotionToggle } from '@/features/site/components/home/MotionToggle'
import { ArrowRight } from '@/features/site/components/icons'
import { BlurWords } from '@/features/site/components/motion/blur-words'

const WHITE_BUTTON =
  'inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-4 text-[14px] font-semibold text-neutral-900 transition-[translate,background-color] hover:bg-white/90 motion-safe:hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
const GLASS_BUTTON =
  'inline-flex h-10 items-center whitespace-nowrap rounded-lg bg-white/10 px-4 text-[14px] font-semibold text-white ring-1 ring-white/30 backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

/** The closing call to action on the looping clip, with white text and buttons. */
export function CtaPanel(): JSX.Element {
  return (
    <section aria-labelledby="home-cta-heading" className={`${HOME_CONTAINER} pb-16 sm:pb-20`}>
      <div className="relative isolate overflow-hidden rounded-2xl bg-neutral-900 px-6 py-20 text-center sm:px-12 sm:py-24">
        <div aria-hidden className="absolute inset-0 -z-10">
          <LoopVideo media={HOME_MEDIA.cta} className="object-[50%_45%]" />
          <div className="absolute inset-0 bg-black/35" />
        </div>
        <MotionToggle />
        <h2
          id="home-cta-heading"
          className="mx-auto max-w-2xl text-3xl leading-[1.15] font-medium tracking-tight text-balance text-white sm:text-[2.6rem]"
        >
          <BlurWords text="Win the answer before your buyer reaches your site." />
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-white/80">
          Get your free GEO score in about 60 seconds. No account needed.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/tools/url-analyzer" className={WHITE_BUTTON}>
            Get your free score
            <ArrowRight className="size-4" />
          </Link>
          <Link href="/contact-sales" className={GLASS_BUTTON}>
            Book a demo
          </Link>
        </div>
      </div>
    </section>
  )
}
