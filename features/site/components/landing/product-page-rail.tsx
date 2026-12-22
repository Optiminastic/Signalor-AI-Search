import type { ReactNode } from 'react'

import { PageBackdrop } from '@/features/site/components/contact-sales/page-backdrop'
import { GridCornerHandles } from '@/features/site/components/landing/home-grid'

interface ProductPageRailProps {
  children: ReactNode
}

/**
 * The ruled `max-w-6xl` column product pages sit in, so every section's edges
 * line up with the nav, the Get started band and the footer.
 */
export function ProductPageRail({ children }: ProductPageRailProps): React.JSX.Element {
  return (
    <div className="relative">
      <PageBackdrop />
      <div className="border-border relative mx-auto max-w-6xl border-x">
        <GridCornerHandles top bottom />
        {children}
      </div>
    </div>
  )
}
