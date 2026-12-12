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
import { Segmented } from '../profile/Segmented'

import { BandsTable } from './BandsTable'
import { seriesColor } from './compare-format'
import { CompareTable } from './CompareTable'
import { CompetitorPicker } from './CompetitorPicker'
import { GapTable } from './GapTable'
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

type TrendMetric = 'referring_domains' | 'authority'

const TREND_OPTIONS: { value: TrendMetric; label: string }[] = [
  { value: 'referring_domains', label: 'Referring domains' },
  { value: 'authority', label: 'Authority' },
]

/** One chart of the last 12 months, switchable between the two headline metrics. */
function Trends({ data }: { data: BacklinkCompare }): JSX.Element {
  const [metric, setMetric] = useState<TrendMetric>('referring_domains')
  return (
    <Card className="!p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
        <CardHead title="Last 12 months" />
        <Segmented
          label="Trend metric"
          options={TREND_OPTIONS}
          value={metric}
          onChange={setMetric}
        />
      </div>
      <div className="px-4 pb-2">
        <TrendChart rows={data.rows} metric={metric} />
      </div>
      <Legend data={data} />
    </Card>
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

/** The order pop-up for a gap site, and the function that opens it. */
function useOrdering(slug: string | undefined): {
  open: (l: Listing) => void
  sheet: ReactNode
} {
  const { brandUrl, brandHost } = useBrandSite()
  const orders = useMarketplaceOrders(slug)
  const [ordering, setOrdering] = useState<Listing | null>(null)
  const sheet = ordering ? (
    <OrderSheet
      listing={ordering}
      slug={slug}
      brandUrl={brandUrl}
      brandHost={brandHost}
      balance={orders.data?.balance ?? 0}
      onClose={() => setOrdering(null)}
      onPlaced={() => setOrdering(null)}
    />
  ) : null
  return { open: setOrdering, sheet }
}

// `vs` in the address holds the chosen competitors; "none" means just your own site.
const NONE = 'none'

function chosen(vs: string | undefined): string[] {
  if (!vs) return []
  return vs === NONE ? [NONE] : vs.split(',').filter(Boolean)
}

/** Backlinks > Overview: your site against the competitors you pick. */
export function CompareOverview(): JSX.Element {
  const nav = useBacklinkNav()
  const { slug } = useBrandSite()
  const asked = chosen(nav.filters.vs)
  const { data, isLoading, isError, error } = useBacklinkCompare(slug, asked)
  const picked = data?.rows.filter(r => !r.is_brand).map(r => r.domain) ?? []
  const onPick = (list: string[]): void => nav.setFilters({ vs: list.join(',') || NONE })
  const order = useOrdering(slug)
  return (
    <div className="flex flex-col gap-4">
      {data && (
        <CompetitorPicker slug={slug} domains={data.domains} picked={picked} onPick={onPick} />
      )}
      {isError && (
        <p role="alert" className="mb-3 text-[13px]" style={{ color: NEG }}>
          {explorerErrorMessage(error)}
        </p>
      )}
      <DataState
        isLoading={isLoading}
        isEmpty={!isError && !data?.rows.length}
        emptyTitle="No backlink data yet"
        emptyHint="Add a competitor above to compare against it."
      >
        {data && <Body data={data} nav={nav} onOrder={order.open} />}
      </DataState>
      {order.sheet}
    </div>
  )
}
