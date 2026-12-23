import Link from 'next/link'

import { HERO_EYEBROW, HERO_TEXT } from '@/features/site/components/campaign/content'
import { HeroUrlForm } from '@/features/site/components/home/HeroUrlForm'
import { HOME_OUTLINE_BUTTON } from '@/features/site/components/home/home-styles'
import { PhotoPill } from '@/features/site/components/home/PhotoPill'

/** The home page hero with the landing headline. */
export function LandingHero(): JSX.Element {
  return (
    <section aria-labelledby="landing-hero-heading" className="relative">
      <div aria-hidden className="home-grid-bg pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-3xl px-5 pt-20 pb-12 text-center sm:pt-28 sm:pb-14">
        <p className="text-primary-ink mb-4 text-[13px] font-semibold">{HERO_EYEBROW}</p>
        <h1
          id="landing-hero-heading"
          className="text-foreground text-[2.4rem] leading-[1.15] font-medium tracking-tight text-balance sm:text-5xl sm:leading-[1.12] lg:text-[3.15rem]"
        >
          The AI visibility platform to win in{' '}
          <PhotoPill background={{ kind: 'clip', crop: 'first' }}>ChatGPT</PhotoPill>
        </h1>
        <p className="text-muted-foreground mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-pretty sm:text-base">
          {HERO_TEXT}
        </p>
        <div className="mt-8 flex flex-wrap items-start justify-center gap-3">
          <HeroUrlForm submitLabel="Get my free score" />
          <Link href="/contact-sales" className={`${HOME_OUTLINE_BUTTON} h-[52px] rounded-xl`}>
            Book a demo
          </Link>
        </div>
        <p className="text-muted-foreground text-[13px]">
          Free summary audit. No account required.
        </p>
      </div>
    </section>
  )
}
