'use client'

import Link from 'next/link'

import { MarketingShell } from '@/features/landing/components/MarketingShell'

import { EnterpriseLeadForm } from '@/features/site/components/contact-sales/enterprise-lead-form'
import { useEnterpriseLeadForm } from '@/features/site/components/contact-sales/use-enterprise-lead-form'
import { ArrowRight, Check } from '@/features/site/components/icons'
import { LANDING_PRIMARY_CTA_CLASS } from '@/features/site/components/landing/constants'
import { LandingFaq } from '@/features/site/components/landing/landing-faq'
import { MailLink } from '@/features/site/components/mail-link'
import { CONTACT_SALES_FAQ } from '@/features/site/lib/landing-contact-content'

const CONTACT_CHANNELS = [
  {
    label: 'Prefer self-serve?',
    node: (
      <Link
        href="/pricing"
        className="text-foreground hover:text-primary-ink inline-flex items-center gap-1 text-[15px] font-semibold transition-colors"
      >
        See plans & pricing
        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      </Link>
    ),
  },
  {
    label: 'Email',
    node: (
      <MailLink
        user="hello"
        subject="Sales inquiry"
        className="text-foreground hover:text-primary-ink inline-flex items-center gap-1 text-[15px] font-semibold transition-colors"
      >
        Email the sales team
        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      </MailLink>
    ),
  },
  {
    label: 'Build on SignalorAI',
    node: (
      <Link
        href="/api"
        className="text-foreground hover:text-primary-ink inline-flex items-center gap-1 text-[15px] font-semibold transition-colors"
      >
        API & MCP docs
        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      </Link>
    ),
  },
] as const

function ContactIntro(): JSX.Element {
  return (
    <div>
      <Link
        href="/pricing"
        className="text-muted-foreground hover:text-foreground text-xs font-medium"
      >
        ← Back to pricing
      </Link>
      <p className="text-muted-foreground mt-6 text-[11px] font-medium tracking-[0.22em] uppercase">
        [ enterprise ]
      </p>
      <h1 className="text-foreground mt-4 text-3xl leading-[1.08] font-bold tracking-tight sm:text-4xl">
        Talk to{' '}
        <span className="decoration-primary/60 underline decoration-dashed decoration-2 underline-offset-4">
          sales
        </span>
      </h1>
      <p className="text-muted-foreground mt-4 max-w-md text-base leading-relaxed">
        For larger brands and agencies with higher prompt volumes, multiple domains, or advanced
        support needs. Tell us what you need and we&apos;ll put together a plan.
      </p>
      <dl className="mt-10 space-y-7">
        {CONTACT_CHANNELS.map(channel => (
          <div key={channel.label}>
            <dt className="text-muted-foreground text-[11px] font-medium tracking-[0.22em] uppercase">
              {channel.label}
            </dt>
            <dd className="mt-1.5">{channel.node}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function SuccessCard(): JSX.Element {
  return (
    <div className="border-success/30 bg-success/5 border p-8 text-center">
      <div className="bg-success/15 mx-auto mb-4 grid h-12 w-12 place-content-center rounded-full">
        <Check className="text-success h-6 w-6" strokeWidth={2.5} aria-hidden />
      </div>
      <h2 className="text-foreground text-xl font-semibold">Thanks — we&apos;ve got it</h2>
      <p className="text-muted-foreground mt-2 text-sm">
        Our team will be in touch shortly. You can head back to pricing in the meantime.
      </p>
      <Link href="/pricing" className={`${LANDING_PRIMARY_CTA_CLASS} mt-6`}>
        Back to pricing
      </Link>
    </div>
  )
}

export default function ContactSalesPage(): JSX.Element {
  const lead = useEnterpriseLeadForm()

  return (
    <MarketingShell>
      <section className="bg-background relative px-6 py-16 lg:px-12 lg:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <ContactIntro />

          <div className="border border-black/8 bg-white p-6 shadow-xs sm:p-8">
            {lead.done ? <SuccessCard /> : <EnterpriseLeadForm state={lead} />}
          </div>
        </div>
      </section>

      <LandingFaq
        sectionId="contact-sales-faq"
        headingId="contact-sales-faq-heading"
        heading="Sales FAQs"
        description="The questions teams ask before moving to an enterprise or agency plan."
        items={CONTACT_SALES_FAQ}
      />
    </MarketingShell>
  )
}
