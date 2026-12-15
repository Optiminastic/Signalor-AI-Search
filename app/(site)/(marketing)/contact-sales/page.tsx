'use client'

import Link from 'next/link'

import { MarketingShell } from '@/features/landing/components/MarketingShell'

import { ContactSalesIntro } from '@/features/site/components/contact-sales/contact-sales-intro'
import { EnterpriseLeadForm } from '@/features/site/components/contact-sales/enterprise-lead-form'
import { useEnterpriseLeadForm } from '@/features/site/components/contact-sales/use-enterprise-lead-form'
import { Check } from '@/features/site/components/icons'
import { LANDING_PRIMARY_CTA_CLASS } from '@/features/site/components/landing/constants'
import { LandingFaq } from '@/features/site/components/landing/landing-faq'
import { CONTACT_SALES_FAQ } from '@/features/site/lib/landing-contact-content'
import { cn } from '@/features/site/lib/utils'

/**
 * Soft pink wash with sweeping curves, as on the design comp. Decorative only.
 * `mirrored` flips the wash top-to-bottom so the FAQ continues the hero's colour;
 * the FAQ leaves `curves` off, since mirrored curves meet the hero's as a leaf shape.
 */
interface PageBackdropProps {
  mirrored?: boolean
  curves?: boolean
}

function PageBackdrop({ mirrored = false, curves = true }: PageBackdropProps): JSX.Element {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden',
        mirrored && '-scale-y-100',
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,#fff5f4_0%,#ffffff_45%,#fdf1f0_100%)]" />
      {curves ? (
        <svg
          className="absolute inset-0 hidden h-full w-full [mask-image:linear-gradient(to_bottom,black_75%,transparent)] sm:block"
          viewBox="0 0 1536 1024"
          preserveAspectRatio="none"
        >
          <path d="M940 0C1080 120 1300 140 1536 90V0Z" fill="#e04a3d" fillOpacity="0.05" />
          <path d="M1536 360C1420 520 1380 700 1536 900Z" fill="#e04a3d" fillOpacity="0.05" />
          <path d="M0 740C260 680 520 820 700 1024H0Z" fill="#e04a3d" fillOpacity="0.06" />
          <path
            d="M0 900C200 860 420 940 560 1024"
            stroke="#e04a3d"
            strokeOpacity="0.12"
            fill="none"
          />
          <path
            d="M1320 110C1420 80 1490 70 1536 72M1400 600C1460 560 1500 540 1536 530"
            stroke="#e04a3d"
            strokeOpacity="0.12"
            fill="none"
          />
        </svg>
      ) : null}
    </div>
  )
}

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
