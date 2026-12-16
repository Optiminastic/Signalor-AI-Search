'use client'

import Link from 'next/link'

import { MarketingShell } from '@/features/landing/components/MarketingShell'

import { ContactSalesIntro } from '@/features/site/components/contact-sales/contact-sales-intro'
import { PageBackdrop } from '@/features/site/components/contact-sales/page-backdrop'
import { EnterpriseLeadForm } from '@/features/site/components/contact-sales/enterprise-lead-form'
import { useEnterpriseLeadForm } from '@/features/site/components/contact-sales/use-enterprise-lead-form'
import { Check } from '@/features/site/components/icons'
import { LANDING_PRIMARY_CTA_CLASS } from '@/features/site/components/landing/constants'
import { LandingFaq } from '@/features/site/components/landing/landing-faq'
import { CONTACT_SALES_FAQ } from '@/features/site/lib/landing-contact-content'

function FormHeader(): JSX.Element {
  return (
    <div className="mb-4">
      <h2 className="text-foreground text-[22px] leading-tight font-bold tracking-[-0.02em] sm:text-[24px]">
        Tell us about your needs
      </h2>
      <p className="text-muted-foreground mt-1 text-[14px]">
        Our team will get back to you within 1–2 business days.
      </p>
    </div>
  )
}

function SuccessCard(): JSX.Element {
  return (
    <div className="py-10 text-center">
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
      <section className="relative flex items-center px-6 py-10 lg:min-h-[calc(100svh-68px)] lg:px-12 lg:py-4">
        <PageBackdrop />
        <div className="relative mx-auto grid w-full max-w-[1200px] items-center gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
          <ContactSalesIntro />

          <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(16,24,40,0.18)] sm:px-8 sm:py-6">
            {lead.done ? (
              <SuccessCard />
            ) : (
              <>
                <FormHeader />
                <EnterpriseLeadForm state={lead} />
              </>
            )}
          </div>
        </div>
      </section>

      <div className="relative">
        <PageBackdrop mirrored curves={false} />
        <LandingFaq
          sectionId="contact-sales-faq"
          headingId="contact-sales-faq-heading"
          heading="Sales FAQs"
          description="The questions teams ask before moving to an enterprise or agency plan."
          items={CONTACT_SALES_FAQ}
          className="border-t-0 bg-transparent"
        />
      </div>
    </MarketingShell>
  )
}
