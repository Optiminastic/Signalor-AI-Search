import Link from 'next/link'

import { HeroUrlForm } from '@/features/site/components/home/HeroUrlForm'
import { HOME_OUTLINE_BUTTON } from '@/features/site/components/home/home-styles'
import { PhotoPill } from '@/features/site/components/home/PhotoPill'

/** Centred headline on a faint grid, two highlighted words, the website box and a sales link. */
export function HeroSection(): JSX.Element {
  return (
    <section aria-labelledby="home-hero-heading" className="relative">
      <div aria-hidden className="home-grid-bg pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-3xl px-5 pt-20 pb-12 text-center sm:pt-28 sm:pb-14">
        <h1
          id="home-hero-heading"
          className="text-foreground text-[2.4rem] leading-[1.15] font-medium tracking-tight text-balance sm:text-5xl sm:leading-[1.12] lg:text-[3.15rem]"
        >
          Get your brand cited in
          <br className="hidden sm:block" />{' '}
          <PhotoPill background={{ kind: 'clip', crop: 'first' }}>AI answers.</PhotoPill>
          {/* Photo: Victoria Medvedeva on Unsplash (Unsplash License). */}
          <PhotoPill background={{ kind: 'photo', src: '/home/pill-rays.jpg' }}>
            Automatically.
          </PhotoPill>
        </h1>
        <p className="text-muted-foreground mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-pretty sm:text-base">
          Your buyers ask AI before they ask you. signalor.ai tracks the answers across the top AI
          engines, finds what&apos;s missing, and drafts the fix for your approval.
        </p>
        <div className="mt-8 flex flex-wrap items-start justify-center gap-3">
          <HeroUrlForm />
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
