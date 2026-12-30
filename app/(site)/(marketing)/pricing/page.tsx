'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'

import { MarketingShell } from '@/features/landing/components/MarketingShell'

import { track } from '@/features/site/amplitude'
import { HomePlanCard } from '@/features/site/components/home/HomePlanCard'
import { GridCornerHandles } from '@/features/site/components/landing/home-grid'
import { LandingFaq } from '@/features/site/components/landing/landing-faq'
import type { PricingAudience } from '@/features/site/components/pricing/audience-switch'
import { featureSectionsFor } from '@/features/site/components/pricing/plan-features'
import { PricingComparison } from '@/features/site/components/pricing/pricing-comparison'
import { isOnSale, type PlanAvailability } from '@/features/site/components/pricing/plan-sale'
import { AGENCY_PLANS, PLANS, type PlanConfig } from '@/features/site/components/pricing/plans'
import { plansFor, REGIONAL_PLANS } from '@/features/site/components/pricing/regional-plans'
import { RegionSwitch } from '@/features/site/components/pricing/region-switch'
import {
  REGION_CURRENCY_WORDS,
  type PricingRegion,
} from '@/features/site/components/pricing/regions'
import { PricingHero } from '@/features/site/components/pricing/pricing-hero'
import { PricingStatsSection } from '@/features/site/components/pricing/pricing-stats-section'
import { SignalorLoader } from '@/features/site/components/ui/signalor-loader'
import { pingPricingViewed } from '@/features/site/lib/api/drip'
import { getSubscriptionStatus } from '@/features/site/lib/api/payments'
import { useSession } from '@/features/site/lib/auth-client'
import { PRICING_FAQ_ITEMS } from '@/features/site/lib/pricing-marketing-content'
import { usePlanAvailability } from '@/features/site/lib/hooks/use-plan-availability'
import { usePricingRegion } from '@/features/site/lib/hooks/use-pricing-region'
import { useOrgStore } from '@/features/site/lib/stores/org-store'
import { cn } from '@/features/site/lib/utils'

const WORK_EMAIL_NOTES: Record<PricingAudience, string> = {
  individual: '',
  brand: ' Brand plans need a work email address.',
  agency: ' Agency plans need a work email address.',
}

/** The line under the plans. It says "coming soon" only for what is really not on sale yet. */
function priceNote(region: PricingRegion, audience: PricingAudience, anyOnSale: boolean): string {
  const soon = anyOnSale
    ? ' Plans marked Coming soon are not on sale yet.'
    : ' Paid plans are coming soon.'
  return `Prices are in ${REGION_CURRENCY_WORDS[region]} a month.${WORK_EMAIL_NOTES[audience]}${soon}`
}

function PricingPageFallback(): JSX.Element {
  return (
    <MarketingShell>
      <div className="flex min-h-[50vh] items-center justify-center px-6 py-24">
        <SignalorLoader size="lg" />
      </div>
    </MarketingShell>
  )
}

const AUDIENCES: readonly PricingAudience[] = ['individual', 'brand', 'agency']

function asAudience(value: string | null): PricingAudience | null {
  return AUDIENCES.find(audience => audience === value) ?? null
}

/**
 * Who the page speaks to: ?audience= (the header's pricing menu sets it) wins, else the account's
 * stored type, else an individual.
 */
function usePricingAudience(): { audience: PricingAudience; isPending: boolean } {
  const param = useSearchParams().get('audience')
  const explicit = asAudience(param)
  const { data: session, isPending } = useSession()
  const email = session?.user?.email
  const [storedAudience, setStoredAudience] = useState<PricingAudience>('individual')
  const audience = explicit ?? storedAudience

  useEffect(() => {
    if (isPending || !email || explicit) return
    getSubscriptionStatus(email)
      .then(status => {
        if (status.account_type) setStoredAudience(status.account_type)
      })
      .catch(() => {
        /* keep the default */
      })
  }, [isPending, email, explicit])

  return { audience, isPending }
}

/** Amplitude, plus the drip enrolment for signed-in visitors. Neither may break the page. */
function usePricingViewed(): void {
  const { data: session } = useSession()
  const user = session?.user
  useEffect(() => {
    const domain = useOrgStore.getState().activeOrg?.url ?? undefined
    track('pricing_page_viewed', { domain })
    if (!user?.email) return
    const firstName = (user.name ?? '').trim().split(/\s+/)[0] ?? ''
    void pingPricingViewed({
      email: user.email,
      amplitude_user_id: user.id,
      first_name: firstName,
      domain,
    }).catch(() => {})
  }, [user?.email, user?.id, user?.name])
}

function PlanGrid({
  plans,
  availability,
}: {
  plans: PlanConfig[]
  availability: PlanAvailability
}): JSX.Element {
  return (
    <ul
      className={cn(
        'mx-auto grid gap-4 md:grid-cols-2',
        plans.length > 3 && 'xl:grid-cols-4',
        plans.length === 3 && 'max-w-5xl lg:grid-cols-3',
        plans.length === 1 && 'max-w-md md:grid-cols-1',
      )}
    >
      {plans.map(plan => (
        <HomePlanCard
          key={plan.id}
          plan={plan}
          showAllFeatures
          onSale={isOnSale(plan, availability)}
        />
      ))}
    </ul>
  )
}

function PricingPageInner(): JSX.Element {
  const { audience, isPending } = usePricingAudience()
  const { region, select: selectRegion } = usePricingRegion()
  const availability = usePlanAvailability()
  usePricingViewed()
  const shown = plansFor(region, audience)
  if (isPending) return <PricingPageFallback />
  return (
    <MarketingShell>
      <PricingHero audience={audience}>
        <RegionSwitch region={region} onSelect={selectRegion} />
      </PricingHero>

      <section id="plans" className="scroll-mt-20" aria-labelledby="pricing-plans-heading">
        <div className="border-border mx-auto max-w-6xl border-x">
          <h2 id="pricing-plans-heading" className="sr-only">
            Choose a plan
          </h2>
          <div className="border-border relative border-t px-6 py-12">
            <GridCornerHandles top />
            <PlanGrid plans={shown} availability={availability} />
            <p className="text-muted-foreground mt-10 text-center text-[11px] font-medium">
              {priceNote(
                region,
                audience,
                shown.some(plan => isOnSale(plan, availability)),
              )}
            </p>
          </div>
        </div>
      </section>

      <section id="compare" aria-labelledby="pricing-compare-heading">
        <div className="border-border mx-auto max-w-6xl border-x">
          <div className="border-border relative border-t px-6 py-14">
            <GridCornerHandles top />
            <h2
              id="pricing-compare-heading"
              className="text-foreground mb-8 text-center text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              Compare plans
            </h2>
            <PricingComparison plans={shown} sections={featureSectionsFor(audience)} />
          </div>
        </div>
      </section>

      <PricingStatsSection />

      <div className="border-border mx-auto max-w-6xl border-x">
        <LandingFaq
          sectionId="pricing-faq"
          headingId="pricing-faq-heading"
          heading="Pricing FAQs"
          description="Plans, billing, and what happens after you subscribe."
          items={[...PRICING_FAQ_ITEMS]}
        />
      </div>
    </MarketingShell>
  )
}

function seoPrice(plan: PlanConfig): string {
  if (plan.price === null) return 'Custom pricing'
  return plan.price === 0
    ? 'Free'
    : `${plan.price.toLocaleString('en-IN')} ${plan.currency} ${plan.period}`
}

/**
 * Server-rendered SEO content (a real <h1> + plan copy) so the page isn't empty or H1-less in
 * the no-JS HTML. The interactive pricing UI is Suspense-gated by `useSearchParams`, so it only
 * streams in with JS. Rendered visually hidden to avoid duplicating the styled hero heading.
 */
function PricingSeoContent(): JSX.Element {
  return (
    <div className="sr-only">
      <h1>Signalor.ai pricing: plans for AI search and GEO visibility</h1>
      <p>
        Compare Signalor.ai plans and pick the tier that matches your brand. Every plan shows
        whether AI engines like ChatGPT, Gemini, Perplexity, and Claude recommend your brand, ignore
        it, or recommend your competitors. Start free on one page, then move up to Basic, Plus, or
        Max as you track more pages and prompts. Agencies choose a plan by the number of client
        brands.
      </p>
      {[...PLANS, ...AGENCY_PLANS, ...REGIONAL_PLANS].map(plan => (
        <section key={`${plan.id}-${plan.currency}`}>
          <h2>
            {plan.label}: {seoPrice(plan)}
            {plan.priceNote ? ` (${plan.priceNote})` : ''}
          </h2>
          <p>{plan.description}</p>
          <ul>
            {plan.features.map(feature => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export default function PricingPage(): JSX.Element {
  return (
    <>
      <PricingSeoContent />
      <Suspense fallback={<PricingPageFallback />}>
        <PricingPageInner />
      </Suspense>
    </>
  )
}
