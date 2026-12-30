'use client'

import { useBacklinkNav } from '@/features/catalyst/components/backlinks/explorer/useBacklinkNav'
import { Segmented } from '@/features/catalyst/components/backlinks/profile/Segmented'
import { Card } from '@/features/catalyst/components/Card'
import { useMarketplaceOrders } from '@/hooks/useMarketplace'

import { BrowseView } from './BrowseView'
import { CreditBalance } from './CreditBalance'
import { OrdersView } from './OrdersView'
import { SitePage } from './site/SitePage'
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

/**
 * Backlinks > Marketplace: browse sites, open one, and track orders. What is open lives in the
 * address (`site`, `view=orders`), so Back and links from Settings > Credits work.
 */
export function MarketplacePanel(): JSX.Element {
  const nav = useBacklinkNav()
  const { slug } = useBrandSite()
  const orders = useMarketplaceOrders(slug)
  const view: View = nav.filters.view === 'orders' ? 'orders' : 'browse'

  if (nav.filters.site) return <SitePage key={nav.filters.site} nav={nav} />
  return (
    <Card>
      <PanelHeader
        view={view}
        onView={next => nav.setFilters({ view: next === 'orders' ? 'orders' : undefined })}
        count={orders.data?.orders.length ?? 0}
        balance={orders.data?.balance}
      />
      {view === 'browse' ? (
        <BrowseView slug={slug} nav={nav} />
      ) : (
        <OrdersView
          slug={slug}
          orders={orders.data?.orders}
          isLoading={orders.isLoading}
          isError={orders.isError}
        />
      )}
    </Card>
  )
}
