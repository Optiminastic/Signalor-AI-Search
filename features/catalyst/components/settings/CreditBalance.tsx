import Link from 'next/link'

import type { Credits } from '@/lib/api/credits'
import { ArrowUpRight, Coins } from '@/lib/icons'

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** The wallet: balance, what it is worth, and where credits are spent. */
export function CreditBalance({
  credits,
  marketplaceHref,
}: {
  credits: Credits
  marketplaceHref: string | null
}): JSX.Element {
  const value = credits.credit_value_inr ? credits.balance * credits.credit_value_inr : null
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--cat-border)] bg-[var(--cat-card)] p-5">
      <div className="flex items-center gap-4">
        <span className="text-primary-ink grid h-11 w-11 place-items-center rounded-lg bg-[rgba(224,74,61,0.1)]">
          <Coins size={20} />
        </span>
        <div>
          <p className="text-[12px] font-medium text-[var(--cat-ink-3)]">Credit balance</p>
          <p className="text-[28px] leading-tight font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
            {credits.balance.toLocaleString('en-US')}
            <span className="ml-1.5 text-[14px] font-medium text-[var(--cat-ink-3)]">credits</span>
          </p>
          {value !== null && (
            <p className="text-[12px] text-[var(--cat-ink-3)]">
              Worth about {INR.format(value)} in backlink placements
            </p>
          )}
        </div>
      </div>
      {marketplaceHref && (
        <Link
          href={marketplaceHref}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--cat-ink)] px-3.5 text-[13px] font-medium text-[var(--cat-card)] transition hover:opacity-90"
        >
          Spend in Marketplace
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </section>
  )
}
