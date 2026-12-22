'use client'

import { SideSheet } from '@/features/catalyst/components/SideSheet'
import type { ShoppingListing } from '@/lib/api/google-shopping'
import type { ProductPage } from '@/lib/api/product-audit'
import { ArrowUpRight } from '@/lib/icons'

import { GoogleShoppingSection } from './google/GoogleShoppingSection'

const SECTION = 'text-[11px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase'

function Header(): JSX.Element {
  return (
    <div className="min-w-0">
      <p className="text-[15px] font-semibold text-[var(--cat-ink)]">Product page check</p>
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        What AI shopping assistants can read, and what to fix
      </p>
    </div>
  )
}

function Checklist({ page }: { page: ProductPage }): JSX.Element {
  if (page.issues.length === 0) {
    return (
      <p className="text-[12.5px] text-[var(--cat-ink-2)]">
        Nothing to fix. This page is ready for AI shopping.
      </p>
    )
  }
  return (
    <ul className="flex flex-col divide-y divide-[var(--cat-card-border)] rounded-xl border border-[var(--cat-card-border)]">
      {page.issues.map(i => (
        <li key={i.code} className="flex flex-col gap-0.5 px-3 py-2.5">
          <span className="flex items-center justify-between gap-2 text-[13px] font-medium text-[var(--cat-ink)]">
            {i.label}
            <span className="shrink-0 text-[11.5px] font-normal text-[var(--cat-ink-3)] tabular-nums">
              -{i.deduction}
            </span>
          </span>
          <span className="text-[12.5px] text-[var(--cat-ink-2)]">{i.fix}</span>
        </li>
      ))}
    </ul>
  )
}

/** One product: its score, what was read, and the fixes worst first. */
interface ProductDrawerProps {
  page: ProductPage
  listing?: ShoppingListing
  onClose: () => void
}

export function ProductDrawer({ page, listing, onClose }: ProductDrawerProps): JSX.Element {
  return (
    <SideSheet label={`Check for ${page.name || page.url}`} header={<Header />} onClose={onClose}>
      <div className="flex w-full max-w-[760px] flex-col gap-5 p-5">
        <div>
          <h3 className="text-[17px] font-semibold text-[var(--cat-ink)]">
            {page.name || 'Product page'}
          </h3>
          <a
            href={page.url}
            target="_blank"
            rel="noreferrer"
            className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate font-mono text-[12px] text-[var(--cat-ink-3)] hover:underline"
          >
            {page.url}
            <ArrowUpRight size={12} aria-hidden />
          </a>
          <p className="mt-2 text-[13px] text-[var(--cat-ink-2)]">
            Score <strong className="text-[var(--cat-ink)] tabular-nums">{page.score}</strong>/100 ·{' '}
            {page.ready ? 'Ready for AI shopping' : 'Needs work'}
          </p>
        </div>
        {listing ? <GoogleShoppingSection listing={listing} /> : null}
        <section className="flex flex-col gap-2">
          <h4 className={SECTION}>Fix list</h4>
          <Checklist page={page} />
        </section>
      </div>
    </SideSheet>
  )
}
