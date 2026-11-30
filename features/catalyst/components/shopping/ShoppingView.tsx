'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import type { ComponentType } from 'react'

import { ShoppingInsightsView } from '@/features/catalyst/components/shopping/insights/ShoppingInsightsView'
import { ProductPagesView } from '@/features/catalyst/components/shopping/products/ProductPagesView'
import { ReviewsView } from '@/features/catalyst/components/shopping/reviews/ReviewsView'
import { BRAND_SOFT, BRAND_STRONG } from '@/features/catalyst/constants'
import { useBrandPath } from '@/hooks/useBrandPath'

interface ShoppingTab {
  key: string
  label: string
  View: ComponentType
}

/** Insights first: what AI answers and backlinks sold. Product pages: how AI shopping reads them. Reviews: ratings and replies. */
const TABS: ShoppingTab[] = [
  { key: 'insights', label: 'Insights', View: ShoppingInsightsView },
  { key: 'products', label: 'Product pages', View: ProductPagesView },
  { key: 'reviews', label: 'Reviews', View: ReviewsView },
]

function Tabs({ active }: { active: ShoppingTab }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <nav aria-label="Shopping" className="flex items-center gap-1">
      {TABS.map(tab => {
        const on = tab.key === active.key
        return (
          <Link
            key={tab.key}
            href={`${brandPath('shopping')}?view=${tab.key}`}
            aria-current={on ? 'page' : undefined}
            className={`rounded-md px-2.5 py-1.5 text-[13px] whitespace-nowrap transition-colors ${on ? 'font-semibold' : 'font-medium hover:bg-[var(--cat-hover)]'}`}
            style={
              on ? { background: BRAND_SOFT, color: BRAND_STRONG } : { color: 'var(--cat-ink-2)' }
            }
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}

/** Shopping: Insights (sales from AI answers and backlinks) and Product pages (the audit). Linkable via ?view=. */
export function ShoppingView(): JSX.Element {
  const params = useSearchParams()
  const active = TABS.find(t => t.key === params.get('view')) ?? TABS[0]
  const ActiveView = active.View
  return (
    <>
      <div className="cat-rise flex shrink-0 flex-wrap items-center gap-3 border-b border-[var(--cat-border)] pb-3">
        <h1 className="text-[19px] font-bold tracking-tight text-[var(--cat-ink)]">Shopping</h1>
        <Tabs active={active} />
      </div>
      <div className="-mx-3 mt-3 min-h-0 flex-1 overflow-y-auto px-3">
        <ActiveView />
      </div>
    </>
  )
}
