import Link from 'next/link'

import type { Credits } from '@/lib/api/credits'

import { SOLID_BUTTON } from '../shared/settings-styles'
import { SettingsCard } from '../shared/SettingsCard'

import { BalanceChart } from './BalanceChart'

interface BalanceCardProps {
  credits: Credits
  /** Null until the account has a brand to order for. */
  marketplaceHref: string | null
}

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** The wallet: how many credits there are now and how that changed. */
export function BalanceCard({ credits, marketplaceHref }: BalanceCardProps): JSX.Element {
  const worth = credits.credit_value_inr ? credits.balance * credits.credit_value_inr : 0
  return (
    <SettingsCard
      title="Credit balance"
      note={
        worth > 0
          ? `Worth about ${INR.format(worth)} in backlink placements`
          : 'Credits pay for backlink placements'
      }
      action={
        <span className="flex items-center gap-3">
          <span className="text-[26px] leading-none font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
            {credits.balance.toLocaleString('en-US')}
          </span>
          {marketplaceHref && (
            <Link href={marketplaceHref} className={SOLID_BUTTON}>
              Spend in Marketplace
            </Link>
          )}
        </span>
      }
    >
      {credits.history.length > 0 ? (
        <BalanceChart history={credits.history} />
      ) : (
        <p className="text-[13px] text-[var(--cat-ink-3)]">
          No credits yet. This chart starts with the first ones you get.
        </p>
      )}
    </SettingsCard>
  )
}
