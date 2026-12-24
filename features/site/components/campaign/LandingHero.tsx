import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { AdLink } from '@/features/site/components/analytics/ad-link'
import { ShotFrame } from '@/features/site/components/campaign/ShotFrame'
import { TRY_HERO_ENGINES, type Shot } from '@/features/site/components/campaign/try-content'
import { engineNamed } from '@/features/site/components/home/engines'
import {
  HOME_CONTAINER,
  HOME_OUTLINE_BUTTON,
  HOME_PRIMARY_BUTTON,
} from '@/features/site/components/home/home-styles'
import { ArrowRight } from '@/features/site/components/icons'
import { cn } from '@/lib/utils'

interface LandingHeroProps {
  /** The id the section is labelled by; unique on the page. */
  headingId: string
  eyebrow: string
  /** The headline. Plain text, or text with a styled part. */
  heading: ReactNode
  /** One bold line under the headline. */
  subline: string
  text: string
  /** A photo from public/home that sits behind the screenshot. */
  photo: string
  shot: Shot
}

function EngineList(): JSX.Element {
  return (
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
  )
}

function Actions(): JSX.Element {
  return (
    <>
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
    </>
  )
}

/** An ad landing page's hero: copy and the sign-up button on the left, the product on a photo on the right. */
export function LandingHero(props: LandingHeroProps): JSX.Element {
  const { headingId, eyebrow, heading, subline, text, photo, shot } = props
  return (
    <section aria-labelledby={headingId} className="relative">
      <div aria-hidden className="home-grid-bg pointer-events-none absolute inset-0" />
      <div
        className={`${HOME_CONTAINER} relative grid grid-cols-[minmax(0,1fr)] items-center gap-10 pt-14 pb-12 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14`}
      >
        <div>
          <p className="text-primary-ink mb-4 text-[13px] font-semibold">{eyebrow}</p>
          <h1
            id={headingId}
            className="text-foreground text-[2.4rem] leading-[1.15] font-medium tracking-tight text-balance sm:text-5xl sm:leading-[1.12]"
          >
            {heading}
          </h1>
          <p className="text-foreground mt-4 text-lg font-medium text-balance sm:text-xl">
            {subline}
          </p>
          <p className="text-muted-foreground mt-4 max-w-lg text-[15px] leading-relaxed text-pretty sm:text-base">
            {text}
          </p>
          <EngineList />
          <Actions />
        </div>
        <ShotFrame photo={photo} shot={shot.src} shotAlt={shot.alt} priority />
      </div>
    </section>
  )
}
