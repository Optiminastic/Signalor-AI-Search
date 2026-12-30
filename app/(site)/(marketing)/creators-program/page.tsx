import type { Metadata } from 'next'
import Link from 'next/link'

import { MarketingShell } from '@/features/landing/components/MarketingShell'

import { ArrowRight } from '@/features/site/components/icons'
import { HomeFaq } from '@/features/site/components/landing/home-faq'
import { ProductPageRail } from '@/features/site/components/landing/product-page-rail'
import { RailDivider } from '@/features/site/components/landing/rail-divider'
import { JsonLd } from '@/features/site/components/seo/json-ld'
import { breadcrumbJsonLd, buildMetadata } from '@/features/site/lib/seo'
import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'
import { RiseIn } from '@/features/site/components/motion/rise-in'

export const metadata: Metadata = buildMetadata({
  title: 'Signalor.ai Creators Program | Earn 20% on Every Referral',
  description:
    'Share Signalor.ai with your audience and earn 20% commission on every first-time GEO subscription. Auto-approved links, 30-day refund window, transparent payouts.',
  path: '/creators-program',
  keywords: [
    'Signalor.ai creators program',
    'GEO affiliate program',
    'AI SEO referral',
    'creator partnerships',
    'SaaS affiliate',
    'GEO platform commissions',
  ],
})

function HowItWorks() {
  const steps = [
    {
      n: '01',
      title: 'Apply',
      body: 'Fill in the form. Auto-approved, your link is live in 30 seconds.',
    },
    {
      n: '02',
      title: 'Share',
      body: 'Post your link to YouTube, X, your newsletter, anywhere your audience hangs out.',
    },
    {
      n: '03',
      title: 'Earn',
      body: 'Get 20% of every first-time subscription. Payouts after a 30-day refund window.',
    },
  ]
  return (
    <Stagger className="grid gap-5 sm:grid-cols-3">
      {steps.map(s => (
        <StaggerItem key={s.n} className="rounded-xl border border-black/8 bg-white p-5">
          <p className="text-primary-ink font-mono text-[11px]">{s.n}</p>
          <p className="text-foreground mt-2 text-base font-semibold">{s.title}</p>
          <p className="text-muted-foreground mt-1 text-[13px] leading-relaxed">{s.body}</p>
        </StaggerItem>
      ))}
    </Stagger>
  )
}

function PerksGrid() {
  const perks = [
    {
      title: '20% commission',
      body: 'On every first paid invoice. Frozen at the moment of payment so you always know the math.',
    },
    {
      title: '10% off for your audience',
      body: 'Applied automatically at checkout. No promo code to remember, no friction.',
    },
    {
      title: '30-day refund window',
      body: 'Commissions lock once the refund window closes. Refunds reverse the entry, no chargebacks.',
    },
    {
      title: 'Auto-approval',
      body: 'Apply once, get your link instantly. No quotas, no kickoff calls, no waiting list.',
    },
    {
      title: 'Last-click attribution',
      body: '30-day cookie. If someone clicks your link, you own the commission for the next 30 days.',
    },
    {
      title: 'Monthly payouts',
      body: 'Wise, PayPal, or bank transfer. We process all locked balances on the first of every month.',
    },
  ]
  return (
    <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {perks.map(p => (
        <StaggerItem key={p.title} className="rounded-xl border border-black/8 bg-white p-5">
          <p className="text-foreground text-sm font-semibold">{p.title}</p>
          <p className="text-muted-foreground mt-1.5 text-[13px] leading-relaxed">{p.body}</p>
        </StaggerItem>
      ))}
    </Stagger>
  )
}

const PROGRAM_FAQ = [
  {
    q: 'When do I get paid?',
    a: 'Commissions are released after the 30-day refund window closes on the original subscription. We process payouts monthly via Wise, PayPal, or bank transfer.',
  },
  {
    q: 'Is the 20% one-time or recurring?',
    a: 'One-time on the first paid invoice. We focus on quality acquisition rather than ongoing rev-share, so the commission is meaningful upfront.',
  },
  {
    q: 'What does my audience get?',
    a: 'A 10% discount applied automatically at checkout on Signalor.ai subscriptions. The discount stacks with annual billing.',
  },
  {
    q: 'Can I edit my profile later?',
    a: 'Yes, re-submit the same email on the apply page and your details update. Your code stays the same.',
  },
  {
    q: 'Are there any restrictions?',
    a: 'No spam, no incentivised clicks (e.g. paying for clicks), no self-referral. We pause partners who violate these and forfeit pending balance.',
  },
  {
    q: 'How do I track my earnings?',
    a: 'Every creator gets a public dashboard at signalor.ai/creators-program/YOUR-CODE, bookmark it. Clicks, attributions, pending and locked commissions all live there.',
  },
].map(i => ({ question: i.q, answer: i.a }))

function PrimaryCta({ size = 'lg' }: { size?: 'lg' | 'sm' }) {
  const sizing = size === 'lg' ? 'h-12 px-6 text-sm' : 'h-10 px-5 text-[13px]'
  return (
    <Link
      href="/creator/sign-up?returnTo=%2Fcreators-program%2Fapply"
      className={`bg-foreground text-background inline-flex items-center gap-2 rounded-md font-semibold shadow-sm hover:opacity-90 ${sizing}`}
    >
      Join the program
      <ArrowRight className="size-4" />
    </Link>
  )
}

export default function CreatorsProgramPage() {
  return (
    <MarketingShell backdrop>
      <JsonLd
        id="ld-creators-program-breadcrumb"
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Creators Program', path: '/creators-program' },
        ])}
      />
      <ProductPageRail>
        {/* Hero */}
        <section className="px-6 py-16 sm:py-20 lg:px-12">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="site-hero-enter text-foreground text-3xl font-semibold tracking-tight sm:text-4xl md:text-[2.65rem] md:leading-[1.05]">
              Earn <span className="text-primary-ink">20%</span> for every signup. Your audience
              saves <span className="text-primary-ink">10%</span>.
            </h1>
            <p className="site-hero-enter-late text-muted-foreground mx-auto mt-4 max-w-xl text-sm leading-relaxed">
              Get a creator link in 30 seconds. Visitors land on Signalor.ai with 10% off; you earn
              20% on every first paid subscription. No quotas, no waiting list, no kickoff call.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <PrimaryCta />
              <Link
                href="#how"
                className="text-foreground hover:bg-muted inline-flex items-center gap-1.5 rounded-md border border-black/12 bg-white px-5 py-2.5 text-[13px] font-semibold"
              >
                How it works
              </Link>
            </div>
            <p className="text-muted-foreground mt-4 text-xs">
              Already a creator?{' '}
              <Link
                href="/creator/sign-in"
                className="text-foreground hover:decoration-foreground font-semibold underline decoration-neutral-300 underline-offset-2"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>

        <RailDivider />

        {/* How it works */}
        <section id="how" className="px-6 py-16 lg:px-12">
          <div>
            <h2 className="text-foreground text-2xl font-semibold tracking-tight sm:text-3xl">
              Three steps. Real revenue share.
            </h2>
            <div className="mt-8">
              <HowItWorks />
            </div>
          </div>
        </section>

        <RailDivider />

        {/* Perks */}
        <section className="px-6 py-16 lg:px-12">
          <div>
            <h2 className="text-foreground text-2xl font-semibold tracking-tight sm:text-3xl">
              Built for creators, not for spreadsheets.
            </h2>
            <p className="text-muted-foreground mt-3 max-w-2xl text-sm">
              Transparent commissions, automatic discount, and a public dashboard you can share with
              your accountant.
            </p>
            <div className="mt-8">
              <PerksGrid />
            </div>
          </div>
        </section>

        <RailDivider />

        <HomeFaq items={PROGRAM_FAQ} />

        <RailDivider />

        {/* Closing CTA */}
        <section className="px-6 py-16 lg:px-12">
          <RiseIn className="mx-auto max-w-3xl rounded-2xl border border-black/8 bg-white px-6 py-10 text-center sm:px-10">
            <h2 className="text-foreground text-2xl font-semibold tracking-tight sm:text-3xl">
              Ready to share Signalor.ai?
            </h2>
            <p className="text-muted-foreground mt-2 text-sm">
              Apply now and get your creator link in 30 seconds.
            </p>
            <div className="mt-6 flex justify-center">
              <PrimaryCta />
            </div>
          </RiseIn>
        </section>
      </ProductPageRail>
    </MarketingShell>
  )
}
