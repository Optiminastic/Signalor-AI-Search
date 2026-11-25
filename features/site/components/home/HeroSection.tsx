import Link from 'next/link'

import { HOME_PHOTOS } from '@/features/site/components/home/home-photos'
import {
  HOME_OUTLINE_BUTTON,
  HOME_PRIMARY_BUTTON,
} from '@/features/site/components/home/home-styles'
import { PhotoPill } from '@/features/site/components/home/PhotoPill'
import { ArrowRight } from '@/features/site/components/icons'

/** Centred headline on a faint grid, two highlighted words, and the two main actions. */
export function HeroSection(): JSX.Element {
  return (
    <section aria-labelledby="home-hero-heading" className="relative">
      <div aria-hidden className="home-grid-bg pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-3xl px-5 pt-20 pb-14 text-center sm:pt-28 sm:pb-16">
        <h1
          id="home-hero-heading"
          className="text-foreground text-[2.4rem] leading-[1.15] font-medium tracking-tight text-balance sm:text-5xl sm:leading-[1.12] lg:text-[3.15rem]"
        >
          Get your brand cited in
          <br className="hidden sm:block" />{' '}
          <PhotoPill photo={HOME_PHOTOS.pillOne} fallback="ink">
            AI answers.
          </PhotoPill>
          <PhotoPill photo={HOME_PHOTOS.pillTwo} fallback="brand">
            Automatically.
          </PhotoPill>
        </h1>
        <p className="text-muted-foreground mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-pretty sm:text-base">
          Stop guessing why ChatGPT, Claude, Gemini and Perplexity recommend your competitors. See
          your score in about 60 seconds, then let the agent ship the fixes.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/tools/url-analyzer" className={HOME_PRIMARY_BUTTON}>
            Start for free
            <ArrowRight className="size-4" />
          </Link>
          <Link href="/contact-sales" className={HOME_OUTLINE_BUTTON}>
            Contact us
          </Link>
        </div>
      </div>
    </section>
  )
}
