'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { HomePlanCard } from '@/features/site/components/home/HomePlanCard'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { ArrowRight } from '@/features/site/components/icons'
import { AudienceSwitch } from '@/features/site/components/pricing/audience-switch'
import type { PricingAudience } from '@/features/site/components/pricing/audience-switch'
import { plansFor } from '@/features/site/components/pricing/regional-plans'
import { REGION_CURRENCY_WORDS } from '@/features/site/components/pricing/regions'
import { usePricingRegion } from '@/features/site/lib/hooks/use-pricing-region'
import { cn } from '@/lib/utils'
import { Reveal } from '@/features/site/components/motion/reveal'

function Banner(): JSX.Element {
  return (
    <div className="relative isolate overflow-hidden rounded-2xl px-6 py-14 text-center sm:py-20">
      {/* Photo: Philipp Hubert on Unsplash (Unsplash License). */}
      <Image
        src="/home/pricing-green.jpg"
        alt=""
        fill
        sizes="(min-width: 1152px) 1152px, 100vw"
        className="-z-10 object-cover"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-black/35" />
      <h2
        id="home-pricing-heading"
        className="text-3xl leading-[1.15] font-medium tracking-tight text-balance text-white sm:text-4xl"
      >
        Start with a free score. Pay when you want the fixes.
      </h2>
      <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-white/85">
        Monthly plans, no contract. Cancel any time.
      </p>
    </div>
  )
}

/** A photo banner, the brand/agency switch the pricing page uses, and the same plans. */
export function PricingTeaser(): JSX.Element {
  const [audience, setAudience] = useState<PricingAudience>('individual')
  const { region } = usePricingRegion()
  const plans = plansFor(region, audience)
  return (
    <section aria-labelledby="home-pricing-heading" className={`${HOME_CONTAINER} py-20 sm:py-28`}>
      <Banner />
      <AudienceSwitch audience={audience} onSelect={setAudience} className="mt-10" />
      <Reveal>
        <ul
          className={cn(
            'mx-auto mt-8 grid gap-4 md:grid-cols-2',
            plans.length > 2 ? 'lg:grid-cols-3' : 'max-w-3xl',
            plans.length === 1 && 'max-w-md md:grid-cols-1',
          )}
        >
          {plans.map(plan => (
            <HomePlanCard key={plan.id} plan={plan} />
          ))}
        </ul>
      </Reveal>
      <p className="text-muted-foreground mt-6 text-center text-[13px]">
        Prices in {REGION_CURRENCY_WORDS[region]} a month.{' '}
        <Link
          href="/pricing"
          className="text-foreground inline-flex items-center gap-1 font-medium hover:underline"
        >
          See every plan
          <ArrowRight className="size-3.5" />
        </Link>
      </p>
    </section>
  )
}
