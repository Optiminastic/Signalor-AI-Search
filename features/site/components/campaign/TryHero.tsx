import Image from 'next/image'
import Link from 'next/link'

import { ShotFrame } from '@/features/site/components/campaign/ShotFrame'
import { HERO_EYEBROW, HERO_TEXT } from '@/features/site/components/campaign/content'
import {
  TRY_HERO_ENGINES,
  TRY_HERO_PHOTO,
  TRY_HERO_SHOT,
} from '@/features/site/components/campaign/try-content'
import { engineNamed } from '@/features/site/components/home/engines'
import { HeroUrlForm } from '@/features/site/components/home/HeroUrlForm'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { PhotoPill } from '@/features/site/components/home/PhotoPill'
import { cn } from '@/lib/utils'

/** The /try hero: copy and the free-score box on the left, the product on a photo on the right. */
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
            The AI visibility platform to win in{' '}
            <PhotoPill background={{ kind: 'clip', crop: 'first' }}>AI search</PhotoPill>
          </h1>
          <p className="text-muted-foreground mt-6 max-w-lg text-[15px] leading-relaxed text-pretty sm:text-base">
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
          <div className="mt-8">
            <HeroUrlForm submitLabel="Get my free score" />
            <p className="text-muted-foreground -mt-3 text-[13px]">
              Free summary audit. No account required.{' '}
              <Link
                href="/contact-sales"
                className="text-foreground font-semibold underline underline-offset-4"
              >
                Book a demo
              </Link>
            </p>
          </div>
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
