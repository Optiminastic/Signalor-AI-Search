import Image from 'next/image'
import Link from 'next/link'

import { AdLink } from '@/features/site/components/analytics/ad-link'
import { HERO_EYEBROW, HERO_TEXT } from '@/features/site/components/campaign/content'
import {
  USE_HERO_PHOTO,
  USE_HERO_SUBTITLE,
  USE_HERO_TITLE,
} from '@/features/site/components/campaign/use-content'
import { HOME_GLASS_BUTTON, HOME_WHITE_BUTTON } from '@/features/site/components/home/home-styles'
import { ArrowRight } from '@/features/site/components/icons'

/** The /use hero: a wide photo card with the headline and the two calls to action on it. */
export function UseHero(): JSX.Element {
  return (
    <section aria-labelledby="use-hero-heading" className="px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="relative isolate flex min-h-[max(460px,calc(100svh-7rem))] items-end justify-center overflow-hidden rounded-xl bg-neutral-900">
        <Image src={USE_HERO_PHOTO} alt="" fill priority sizes="100vw" className="object-cover" />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20"
        />
        <div className="relative px-5 pb-10 text-center sm:pb-14">
          <p className="mb-3 text-[13px] font-semibold text-white/90">{HERO_EYEBROW}</p>
          <h1
            id="use-hero-heading"
            className="mx-auto max-w-4xl text-[2.25rem] leading-[1.08] font-medium tracking-tight text-balance text-white sm:text-6xl lg:text-7xl"
          >
            {USE_HERO_TITLE}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-snug font-medium text-balance text-white/90 sm:text-2xl">
            {USE_HERO_SUBTITLE}
          </p>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-pretty text-white/75">
            {HERO_TEXT}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <AdLink href="/sign-up" className={HOME_WHITE_BUTTON}>
              Create a free account
              <ArrowRight className="size-4" />
            </AdLink>
            <Link href="/contact-sales" className={HOME_GLASS_BUTTON}>
              Book a demo
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
