import Image from 'next/image'
import Link from 'next/link'

import { HERO_EYEBROW, HERO_TEXT } from '@/features/site/components/campaign/content'
import {
  USE_HERO_PHOTO,
  USE_HERO_SUBTITLE,
  USE_HERO_TITLE,
} from '@/features/site/components/campaign/use-content'
import {
  HOME_CONTAINER,
  HOME_GLASS_BUTTON,
  HOME_WHITE_BUTTON,
} from '@/features/site/components/home/home-styles'
import { ArrowRight } from '@/features/site/components/icons'

/** The /use hero: a wide photo card with the headline and the two calls to action on it. */
export function UseHero(): JSX.Element {
  return (
    <section aria-labelledby="use-hero-heading" className={`${HOME_CONTAINER} pt-6 sm:pt-8`}>
      <div className="relative isolate flex min-h-[460px] items-end justify-center overflow-hidden rounded-2xl bg-neutral-900 sm:min-h-[560px]">
        <Image
          src={USE_HERO_PHOTO}
          alt=""
          fill
          priority
          sizes="(min-width: 1152px) 1100px, 100vw"
          className="object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20"
        />
        <div className="relative px-5 pb-10 text-center sm:pb-14">
          <p className="mb-3 text-[13px] font-semibold text-white/90">{HERO_EYEBROW}</p>
          <h1
            id="use-hero-heading"
            className="mx-auto max-w-3xl text-[2rem] leading-[1.1] font-medium tracking-tight text-balance text-white sm:text-6xl"
          >
            {USE_HERO_TITLE}
            <span className="block text-white/80">{USE_HERO_SUBTITLE}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-pretty text-white/85">
            {HERO_TEXT}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link href="/tools/url-analyzer" className={HOME_WHITE_BUTTON}>
              Get my free score
              <ArrowRight className="size-4" />
            </Link>
            <Link href="/contact-sales" className={HOME_GLASS_BUTTON}>
              Book a demo
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
