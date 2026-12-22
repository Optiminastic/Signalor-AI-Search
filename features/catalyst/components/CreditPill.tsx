'use client'

import Link from 'next/link'

import { CONTROL_CHIP } from '@/features/catalyst/components/control-styles'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useMarketplace } from '@/hooks/useMarketplace'

/** Same query the Marketplace tab opens with, so the two share one cached request. */
const MARKETPLACE_QUERY = { page_size: 25 } as const

/**
 * The brand's credit balance in the top bar, linking to the Marketplace where credits are spent.
 *
 * Hidden until the balance has loaded: a "0 cr" flash on every page load would read as an
 * empty wallet.
 */
export function CreditPill(): JSX.Element | null {
  const { slug } = useActiveProject()
  const brandPath = useBrandPath()
  const { data } = useMarketplace(slug, MARKETPLACE_QUERY)
  if (!data) return null
  return (
    <Link
      href={`${brandPath('backlinks')}?tab=marketplace`}
      title="Credit balance. Spend credits on Marketplace placements."
      className={`${CONTROL_CHIP} hidden shrink-0 gap-1.5 md:inline-flex`}
    >
      <span className="font-semibold tabular-nums">{data.balance.toLocaleString('en-US')}</span>
      <span className="text-[var(--cat-ink-3)]">cr</span>
    </Link>
  )
}
