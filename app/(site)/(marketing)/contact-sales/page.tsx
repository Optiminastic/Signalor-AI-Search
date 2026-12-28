'use client'

import { MarketingShell } from '@/features/landing/components/MarketingShell'

import { ContactSalesIntro } from '@/features/site/components/contact-sales/contact-sales-intro'
import { EnterpriseLeadForm } from '@/features/site/components/contact-sales/enterprise-lead-form'
import { useEnterpriseLeadForm } from '@/features/site/components/contact-sales/use-enterprise-lead-form'
import { HomeFaq } from '@/features/site/components/landing/home-faq'
import { ProductPageRail } from '@/features/site/components/landing/product-page-rail'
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

export default function ContactSalesPage(): JSX.Element {
  const lead = useEnterpriseLeadForm()

  return (
    <MarketingShell backdrop>
      <ProductPageRail>
        <section className="relative px-6 py-14 lg:px-12 lg:py-16">
          <div className="relative grid w-full items-center gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-12">
            <ContactSalesIntro />

            <div className="site-hero-enter-late rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(16,24,40,0.18)] sm:px-8 sm:py-6">
              <FormHeader />
              <EnterpriseLeadForm state={lead} />
            </div>
          </div>
        </section>

        <HomeFaq items={CONTACT_SALES_FAQ} />
      </ProductPageRail>
    </MarketingShell>
  )
}
