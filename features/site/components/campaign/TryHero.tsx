import Image from 'next/image'
import Link from 'next/link'

import { AdLink } from '@/features/site/components/analytics/ad-link'
import { ShotFrame } from '@/features/site/components/campaign/ShotFrame'
import {
  HERO_EYEBROW,
  HERO_TEXT,
  LANDING_ENROLL_LINE,
} from '@/features/site/components/campaign/content'
import {
  TRY_HERO_ENGINES,
  TRY_HERO_PHOTO,
  TRY_HERO_SHOT,
} from '@/features/site/components/campaign/try-content'
import { engineNamed } from '@/features/site/components/home/engines'
import {
  HOME_CONTAINER,
  HOME_OUTLINE_BUTTON,
  HOME_PRIMARY_BUTTON,
} from '@/features/site/components/home/home-styles'
import { ArrowRight } from '@/features/site/components/icons'
import { PhotoPill } from '@/features/site/components/home/PhotoPill'
import { cn } from '@/lib/utils'

/** The /try hero: copy and the sign-up button on the left, the product on a photo on the right. */
export function TryHero(): JSX.Element {
  return (
    <section aria-labelledby="try-hero-heading" className="relative">
      <div aria-hidden className="home-grid-bg pointer-events-none absolute inset-0" />
      <div
        className={`${HOME_CONTAINER} relative grid grid-cols-[minmax(0,1fr)] items-center gap-10 pt-14 pb-12 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14`}
      >
        <div>
          <p className="text-primary-ink mb-4 text-[13px] font-semibold">{HERO_EYEBROW}</p>
          <h1
            id="try-hero-heading"
            className="text-foreground text-[2.4rem] leading-[1.15] font-medium tracking-tight text-balance sm:text-5xl sm:leading-[1.12]"
          >
            Rank your brand <span className="whitespace-nowrap">No. 1 on</span>{' '}
            <PhotoPill background={{ kind: 'clip', crop: 'first' }}>the internet</PhotoPill>
          </h1>
          <p className="text-foreground mt-4 text-lg font-medium text-balance sm:text-xl">
            {LANDING_ENROLL_LINE}
          </p>
          <p className="text-muted-foreground mt-4 max-w-lg text-[15px] leading-relaxed text-pretty sm:text-base">
            {HERO_TEXT}
          </p>
          <ul
            aria-label="AI engines checked"
            className="mt-6 grid max-w-xs grid-cols-2 gap-y-2.5 sm:flex sm:max-w-none sm:flex-wrap sm:gap-x-5"
          >
            {TRY_HERO_ENGINES.map(name => {
              const engine = engineNamed(name)
              if (!engine) return null
              return (
                <li
                  key={name}
                  className="text-foreground/80 flex items-center gap-2 text-[14px] font-medium"
                >
                  <Image
                    src={engine.logo}
                    alt=""
                    width={20}
                    height={20}
                    className={cn('size-5', engine.invertInDark && 'dark:invert')}
                  />
                  {name}
                </li>
              )
            })}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <AdLink href="/sign-up" className={HOME_PRIMARY_BUTTON}>
              Create a free account
              <ArrowRight className="size-4" />
            </AdLink>
            <Link href="/contact-sales" className={HOME_OUTLINE_BUTTON}>
              Book a demo
            </Link>
          </div>
          <p className="text-muted-foreground mt-4 text-[13px]">
            Sign up, add your website, and see what AI engines say about you.
          </p>
        </div>
        <ShotFrame
          photo={TRY_HERO_PHOTO}
          shot={TRY_HERO_SHOT.src}
          shotAlt={TRY_HERO_SHOT.alt}
          priority
        />
      </div>
    </section>
  )
}
