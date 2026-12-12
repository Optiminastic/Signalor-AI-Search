'use client'

import { useState, type ReactNode } from 'react'

import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { DataState } from '@/features/catalyst/components/DataState'
import { NEG } from '@/features/catalyst/constants'
import { explorerErrorMessage, useBacklinkCompare } from '@/hooks/useBacklinkExplorer'
import { useMarketplaceOrders } from '@/hooks/useMarketplace'
import type { BacklinkCompare } from '@/lib/api/backlinkExplorer'
import type { Listing } from '@/lib/api/marketplace'

import { useBacklinkNav, type BacklinkNav } from '../explorer/useBacklinkNav'
import { OrderSheet } from '../marketplace/OrderSheet'
import { useBrandSite } from '../marketplace/useBrandSite'

import { BandsTable } from './BandsTable'
import { seriesColor } from './compare-format'
import { CompareTable } from './CompareTable'
import { GapTable } from './GapTable'
import { LinkMix } from './LinkMix'
import { TrendChart } from './TrendChart'

function Section({
  title,
  hint,
  children,
}: {
  title: string
  hint?: string
  children: ReactNode
}): JSX.Element {
  return (
    <Card className="!p-0">
      <div className="px-4 pt-4">
        <CardHead title={title} />
        {hint && <p className="-mt-1 mb-2 text-[12px] text-[var(--cat-ink-3)]">{hint}</p>}
      </div>
      {children}
    </Card>
  )
}

function Legend({ data }: { data: BacklinkCompare }): JSX.Element {
  return (
    <div className="flex flex-wrap justify-center gap-4 pb-4 text-[12px] text-[var(--cat-ink-2)]">
      {data.rows.map((r, i) => (
        <span key={r.domain} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: seriesColor(i) }} />
          {r.domain}
        </span>
      ))}
    </div>
  )
}

function Trends({ data }: { data: BacklinkCompare }): JSX.Element {
  return (
    <Section title="Last 12 months">
      <div className="grid grid-cols-1 gap-4 px-4 pb-2 lg:grid-cols-2">
        <div>
          <h3 className="mb-1 text-[13px] font-semibold text-[var(--cat-ink)]">Authority</h3>
          <TrendChart rows={data.rows} metric="authority" />
        </div>
        <div>
          <h3 className="mb-1 text-[13px] font-semibold text-[var(--cat-ink)]">
            Referring domains
          </h3>
          <TrendChart rows={data.rows} metric="referring_domains" />
        </div>
      </div>
      <Legend data={data} />
    </Section>
  )
}

function Body({
  data,
  nav,
  onOrder,
}: {
  data: BacklinkCompare
  nav: BacklinkNav
  onOrder: (l: Listing) => void
}): JSX.Element {
  return (
    <div className="flex flex-col gap-4">
      <Section title="You vs your competitors" hint="Click a number to open that list.">
        <CompareTable rows={data.rows} nav={nav} />
      </Section>
      <Trends data={data} />
      <LinkMix rows={data.rows} nav={nav} />
      <Section title="Referring domains by authority">
        <BandsTable rows={data.rows} nav={nav} />
      </Section>
      <Section
        title="Top link-building opportunities"
        hint="Sites linking to your competitors but not to you."
      >
        <GapTable gap={data.gap} targets={data.gap_targets} nav={nav} onOrder={onOrder} />
      </Section>
    </div>
  )
}

/** Backlinks > Overview: your site against your tracked competitors. */
export function CompareOverview(): JSX.Element {
  const nav = useBacklinkNav()
  const { slug, brandUrl, brandHost } = useBrandSite()
  const { data, isLoading, isError, error } = useBacklinkCompare(slug)
  const orders = useMarketplaceOrders(slug)
  const [ordering, setOrdering] = useState<Listing | null>(null)
  return (
    <>
      {isError && (
        <p role="alert" className="mb-3 text-[13px]" style={{ color: NEG }}>
          {explorerErrorMessage(error)}
        </p>
      )}
      <DataState
        isLoading={isLoading}
        isEmpty={!isError && !data?.rows.length}
        emptyTitle="No backlink data yet"
        emptyHint="Add your competitors to compare against them."
      >
        {data && <Body data={data} nav={nav} onOrder={setOrdering} />}
      </DataState>
      {ordering && (
        <OrderSheet
          listing={ordering}
          slug={slug}
          brandUrl={brandUrl}
          brandHost={brandHost}
          balance={orders.data?.balance ?? 0}
          onClose={() => setOrdering(null)}
          onPlaced={() => setOrdering(null)}
        />
      )}
    </>
  )
}
