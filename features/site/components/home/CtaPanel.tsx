import Link from 'next/link'

import { AdLink } from '@/features/site/components/analytics/ad-link'
import { CalmBackdrop } from '@/features/site/components/home/CalmBackdrop'
import { HOME_MEDIA } from '@/features/site/components/home/home-media'
import {
  HOME_CONTAINER,
  HOME_GLASS_BUTTON,
  HOME_WHITE_BUTTON,
} from '@/features/site/components/home/home-styles'
import { LoopVideo } from '@/features/site/components/home/LoopVideo'
import { MotionToggle } from '@/features/site/components/home/MotionToggle'
import { ArrowRight } from '@/features/site/components/icons'
import { BlurWords } from '@/features/site/components/motion/blur-words'

interface CtaPanelProps {
  /** `score` (the home page) offers the free score; `signUp` (the ad landing pages) offers an account. */
  variant?: 'score' | 'signUp'
}

const OFFERS = {
  score: {
    text: 'Get your free GEO score in about 60 seconds. No account needed.',
    label: 'Get your free score',
    href: '/tools/url-analyzer',
  },
  signUp: {
    text: 'Create your account, add your website, and see what AI engines say about you.',
    label: 'Create a free account',
    href: '/sign-up',
  },
} as const

/** The home page's looping clip, with the button that pauses it. */
function ClipBackdrop(): JSX.Element {
  return (
    <>
      <div aria-hidden className="absolute inset-0 -z-10">
        <LoopVideo media={HOME_MEDIA.cta} className="object-[50%_45%]" />
        <div className="absolute inset-0 bg-black/35" />
      </div>
      <MotionToggle />
    </>
  )
}

/** The closing call to action: on the looping clip on the home page, on a calm dark panel on the ad pages. */
export function CtaPanel({ variant = 'score' }: CtaPanelProps): JSX.Element {
  const offer = OFFERS[variant]
  return (
    <section aria-labelledby="home-cta-heading" className={`${HOME_CONTAINER} pb-16 sm:pb-20`}>
      <div className="relative isolate overflow-hidden rounded-2xl bg-neutral-900 px-6 py-20 text-center sm:px-12 sm:py-24">
        {variant === 'score' ? <ClipBackdrop /> : <CalmBackdrop onDark />}
        <h2
          id="home-cta-heading"
          className="mx-auto max-w-2xl text-3xl leading-[1.15] font-medium tracking-tight text-balance text-white sm:text-[2.6rem]"
        >
          <BlurWords text="Win the answer before your buyer reaches your site." />
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-white/80">
          {offer.text}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <AdLink href={offer.href} className={HOME_WHITE_BUTTON}>
            {offer.label}
            <ArrowRight className="size-4" />
          </AdLink>
          {variant === 'score' && (
            <Link href="/contact-sales" className={HOME_GLASS_BUTTON}>
              Book a demo
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
