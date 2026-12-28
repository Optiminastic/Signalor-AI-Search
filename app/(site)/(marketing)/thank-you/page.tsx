import type { Metadata } from 'next'
import Link from 'next/link'

import { MarketingShell } from '@/features/landing/components/MarketingShell'
import { Check } from '@/features/site/components/icons'
import { LANDING_PRIMARY_CTA_CLASS } from '@/features/site/components/landing/constants'
import { ProductPageRail } from '@/features/site/components/landing/product-page-rail'

// Only reached after sending a form, so it stays out of search results.
export const metadata: Metadata = {
  title: 'Thank you',
  description: 'We have received your message.',
  robots: { index: false, follow: true },
}

const SECONDARY =
  'ring-border bg-card text-foreground hover:bg-muted/50 inline-flex h-10 items-center rounded-md px-5 text-sm font-medium shadow-sm ring-1 transition'

export default function ThankYouPage(): JSX.Element {
  return (
    <MarketingShell backdrop>
      <ProductPageRail>
        <main className="px-6 py-24 text-center md:py-32">
          <div className="bg-success/10 mx-auto grid size-14 place-content-center rounded-full">
            <Check className="text-success size-7" strokeWidth={2.5} aria-hidden />
          </div>
          <h1 className="site-hero-enter text-foreground mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
            Thank you for reaching out
          </h1>
          <p className="site-hero-enter-late text-muted-foreground mx-auto mt-4 max-w-md text-[16px] leading-relaxed">
            We&apos;ve got your message. Our team will read it and get back to you by email within
            1–2 business days.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className={LANDING_PRIMARY_CTA_CLASS}>
              Back to homepage
            </Link>
            <Link href="/blog" className={SECONDARY}>
              Read the blog
            </Link>
          </div>
        </main>
      </ProductPageRail>
    </MarketingShell>
  )
}
