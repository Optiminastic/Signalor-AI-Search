'use client'

import type { ReactNode } from 'react'

import type { PricingAudience } from '@/features/site/components/pricing/audience-switch'
import { PricingEngineStrip } from '@/features/site/components/pricing/pricing-engine-strip'
import { GridCornerHandles } from '@/features/site/components/landing/home-grid'

interface PricingHeroProps {
  /** Drives the headline, so the page speaks to whoever the visitor chose in the header menu. */
  audience: PricingAudience
  /** The currency control rendered under the headline. */
  children?: ReactNode
}

/** The headline follows whoever the header's pricing menu sent here. */
const TITLES: Record<PricingAudience, string> = {
  individual: 'Pricing for individuals',
  brand: 'Pricing for brands',
  agency: 'Pricing for agencies',
}

/**
 * The pricing page's opening.
 *
 * Deliberately short. Everything here costs the visitor scroll before they can
 * see a price, and the page's job is to get them to the cards, so it carries a
 * headline, the currency and the engines every plan tracks.
 * The eyebrow was dropped as redundant (the headline already says "Pricing"),
 * and the engine strip is one compact row rather than a labelled block.
 */
export function PricingHero({ audience, children }: PricingHeroProps): JSX.Element {
  return (
    <section aria-labelledby="pricing-hero-heading">
      <div className="border-border relative z-10 mx-auto max-w-6xl border-x px-6 pt-12 pb-8 sm:pt-16 sm:pb-10">
        <GridCornerHandles top />

        <div className="mx-auto max-w-2xl text-center">
          <h1
            id="pricing-hero-heading"
            className="site-hero-enter text-foreground text-4xl leading-[1.06] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.25rem]"
          >
            {TITLES[audience]}
          </h1>

          {children ? <div className="mt-7 flex justify-center">{children}</div> : null}

          <PricingEngineStrip />
        </div>
      </div>
    </section>
  )
}
