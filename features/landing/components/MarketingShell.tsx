import type { ReactNode } from 'react'

import { LandingNav } from '@/features/landing/components/LandingNav'
import { PageBreadcrumbs } from '@/features/landing/components/PageBreadcrumbs'
import { PageBackdrop } from '@/features/site/components/contact-sales/page-backdrop'
import { HomeCta } from '@/features/site/components/landing/home-cta'
import { HomeFooter } from '@/features/site/components/landing/home-footer'

interface MarketingShellProps {
  children: ReactNode
  /** Continue the page's pink backdrop behind the Get started band and footer. */
  backdrop?: boolean
  /** This page's name in the breadcrumb, when its address can't give it (a blog post). */
  crumb?: string
}

/**
 * Marketing chrome — fixed top nav + breadcrumb + pre-footer CTA + footer — shared by every
 * non-home marketing/tool/blog page, mirroring the home page's chrome (the
 * hairline-grid CTA band and footer). The announcement pill lives inside each
 * page's hero now, not above the nav. Page bodies are passed through untouched.
 */
export function MarketingShell({
  children,
  backdrop = false,
  crumb,
}: MarketingShellProps): JSX.Element {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#fafafa] font-sans [&_[id]]:scroll-mt-24">
      <LandingNav />
      <PageBreadcrumbs current={crumb} />
      {children}
      {backdrop ? (
        <div className="relative">
          {/* Mirrored so the wash carries on from the page above instead of restarting. */}
          <PageBackdrop mirrored curves={false} />
          <div className="relative">
            <HomeCta />
            <HomeFooter />
          </div>
        </div>
      ) : (
        <>
          <HomeCta />
          <HomeFooter />
        </>
      )}
    </div>
  )
}
