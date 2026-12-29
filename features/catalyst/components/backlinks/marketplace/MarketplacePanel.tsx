'use client'

import { useSearchParams } from 'next/navigation'
import { useState } from 'react'

import { Segmented } from '@/features/catalyst/components/backlinks/profile/Segmented'
import { Card } from '@/features/catalyst/components/Card'
import { useMarketplaceOrders } from '@/hooks/useMarketplace'
import type { Listing } from '@/lib/api/marketplace'

import { BrowseView } from './BrowseView'
import { CreditBalance } from './CreditBalance'
import { OrderSheet } from './OrderSheet'
import { OrdersView } from './OrdersView'
import { useBrandSite } from './useBrandSite'

type View = 'browse' | 'orders'

interface PanelHeaderProps {
  view: View
  onView: (view: View) => void
  count: number
  balance: number | undefined
}

function PanelHeader({ view, onView, count, balance }: PanelHeaderProps): JSX.Element {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <Segmented<View>
        label="Marketplace view"
        value={view}
        onChange={onView}
        options={[
          { value: 'browse', label: 'Browse' },
          { value: 'orders', label: count ? `My orders (${count})` : 'My orders' },
        ]}
      />
      <CreditBalance balance={balance} />
    </div>
  )
}

/** Settings > Credits links straight to the orders behind each credit change. */
function useMarketView(): [View, (view: View) => void] {
  const asked = useSearchParams()?.get('view') === 'orders'
  return useState<View>(asked ? 'orders' : 'browse')
}

/** Backlinks > Marketplace: browse sites to be placed on, and track orders. */
export function MarketplacePanel(): JSX.Element {
  const { slug, brandUrl, brandHost } = useBrandSite()
  const [view, setView] = useMarketView()
  const [ordering, setOrdering] = useState<Listing | null>(null)
  const orders = useMarketplaceOrders(slug)

  return (
    <Card>
      <PanelHeader
        view={view}
        onView={setView}
        count={orders.data?.orders.length ?? 0}
        balance={orders.data?.balance}
      />
      {view === 'browse' ? (
        <BrowseView slug={slug} onOrder={setOrdering} />
      ) : (
        <OrdersView
          slug={slug}
          orders={orders.data?.orders}
          isLoading={orders.isLoading}
          isError={orders.isError}
        />
      )}
      {ordering && (
        <OrderSheet
          listing={ordering}
          slug={slug}
          brandUrl={brandUrl}
          brandHost={brandHost}
          balance={orders.data?.balance ?? 0}
          onClose={() => setOrdering(null)}
          onPlaced={() => {
            setOrdering(null)
            setView('orders')
          }}
        />
      )}
    </Card>
  )
}
