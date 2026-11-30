'use client'

import { useState } from 'react'

import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import type { GoogleShopping } from '@/lib/api/google-shopping'
import type { ProductAudit } from '@/lib/api/product-audit'

import { ProductDrawer } from './ProductDrawer'
import { ProductSummaryStrip } from './ProductSummaryStrip'
import { ProductTable } from './ProductTable'
import { TopIssuesCard } from './TopIssuesCard'

function EmptyResult({ audit }: { audit: ProductAudit }): JSX.Element {
  const message =
    audit.status === 'failed' ? audit.error || 'The audit failed. Try again.' : audit.note
  return (
    <section className={`${PLAN_CARD} p-6 text-center`}>
      <p className="text-[14px] font-semibold text-[var(--cat-ink)]">No product pages found</p>
      <p className="mt-1 text-[12.5px] text-[var(--cat-ink-3)]">
        {message || 'We couldn’t find product pages in your sitemap.'}
      </p>
    </section>
  )
}

/** A finished audit: totals, the top issues across products, and every product. */
export function ProductAuditResults({
  audit,
  google,
}: {
  audit: ProductAudit
  google: GoogleShopping
}): JSX.Element {
  const [openUrl, setOpenUrl] = useState<string | null>(null)
  if (audit.product_count === 0) return <EmptyResult audit={audit} />
  const open = audit.pages.find(p => p.url === openUrl)
  const listings = google.check?.listings
  return (
    <div className="flex flex-col gap-4">
      <ProductSummaryStrip audit={audit} google={google.check} />
      {audit.note ? <p className="text-[12px] text-[var(--cat-ink-3)]">{audit.note}</p> : null}
      <TopIssuesCard audit={audit} />
      <section aria-label="Products" className={PLAN_CARD}>
        <ProductTable pages={audit.pages} listings={listings} onOpen={setOpenUrl} />
      </section>
      {open ? (
        <ProductDrawer
          page={open}
          listing={listings?.[open.url]}
          onClose={() => setOpenUrl(null)}
        />
      ) : null}
    </div>
  )
}
