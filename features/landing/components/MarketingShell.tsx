import type { ReactNode } from 'react'

import { LandingNav } from '@/features/landing/components/LandingNav'
import { PageBackdrop } from '@/features/site/components/contact-sales/page-backdrop'
import { HomeCta } from '@/features/site/components/landing/home-cta'
import { HomeFooter } from '@/features/site/components/landing/home-footer'

interface MarketingShellProps {
  children: ReactNode
  /** Continue the page's pink backdrop behind the Get started band and footer. */
  backdrop?: boolean
}

/**
 * Marketing chrome — top nav + pre-footer CTA + footer — shared by every
 * non-home marketing/tool/blog page, mirroring the home page's chrome (the
 * hairline-grid CTA band and footer). The announcement pill lives inside each
 * page's hero now, not above the nav. Page bodies are passed through untouched.
 */
export function MarketingShell({ children, backdrop = false }: MarketingShellProps): JSX.Element {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#fafafa] font-sans">
      <LandingNav />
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
