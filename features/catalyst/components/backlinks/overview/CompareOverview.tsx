'use client'

import { useState, type ReactNode } from 'react'

import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { DataState } from '@/features/catalyst/components/DataState'
import { BacklinksSkeleton } from '@/features/catalyst/components/skeletons/BacklinksSkeleton'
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
import { CompareBar } from './CompareBar'
import { CompareTable } from './CompareTable'
import { GapTable } from './GapTable'
import { TrendChart, type Metric } from './TrendChart'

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

/** Shared legend: a checkbox per domain switches its line off in both charts. */
function Legend({ data, hidden, onToggle }: LegendProps): JSX.Element {
  return (
    <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 border-t border-[var(--cat-border)] px-4 py-3 text-[12.5px] text-[var(--cat-ink-2)]">
      {data.rows.map((r, i) => (
        <label key={r.domain} className="flex cursor-pointer items-center gap-1.5">
          <input
            type="checkbox"
            checked={!hidden.has(r.domain)}
            onChange={() => onToggle(r.domain)}
            className="h-3.5 w-3.5 cursor-pointer"
            style={{ accentColor: seriesColor(i) }}
          />
          {r.domain}
        </label>
      ))}
    </div>
  )
}

interface LegendProps {
  data: BacklinkCompare
  hidden: Set<string>
  onToggle: (domain: string) => void
}

function ChartPanel({
  title,
  metric,
  data,
  hidden,
}: {
  title: string
  metric: Metric
  data: BacklinkCompare
  hidden: Set<string>
}): JSX.Element {
  return (
    <div className="min-w-0 px-4 pt-4">
      <div className="mb-1 flex items-baseline justify-between">
        <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">{title}</h3>
        <span className="text-[12px] text-[var(--cat-ink-3)]">Last 12 months</span>
      </div>
      <TrendChart rows={data.rows} metric={metric} hidden={hidden} />
    </div>
  )
}

/** Authority and referring domains side by side, sharing one legend. */
function Trends({ data }: { data: BacklinkCompare }): JSX.Element {
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const toggle = (domain: string): void =>
    setHidden(prev => {
      const next = new Set(prev)
      if (next.has(domain)) next.delete(domain)
      else next.add(domain)
      return next
    })
  return (
    <Card className="!p-0">
      <div className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-[var(--cat-border)]">
        <ChartPanel title="Authority" metric="authority" data={data} hidden={hidden} />
        <ChartPanel
          title="Referring domains"
          metric="referring_domains"
          data={data}
          hidden={hidden}
        />
      </div>
      <Legend data={data} hidden={hidden} onToggle={toggle} />
    </Card>
  )
}

interface BodyProps {
  data: BacklinkCompare
  nav: BacklinkNav
  slug: string | undefined
  onPick: (domains: string[]) => void
  onOrder: (l: Listing) => void
}

function Body({ data, nav, slug, onPick, onOrder }: BodyProps): JSX.Element {
  // A competitor whose numbers failed still counts as picked, so its slot doesn't vanish.
  const picked = [...data.rows.filter(r => !r.is_brand).map(r => r.domain), ...data.unavailable]
  return (
    <div className="flex flex-col gap-4">
      <Card className="!p-0">
        <CompareBar slug={slug} domains={data.domains} picked={picked} onPick={onPick} />
        <div className="pt-3">
          <CompareTable rows={data.rows} nav={nav} />
          {data.unavailable.length > 0 && (
            <p className="px-4 py-3 text-[12px] text-[var(--cat-ink-3)]">
              Couldn&apos;t load numbers for {data.unavailable.join(', ')} right now.
            </p>
          )}
        </div>
      </Card>
      <Trends data={data} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Section title="Referring domains by authority" hint="Click a number to open those sites.">
          <BandsTable rows={data.rows} nav={nav} />
        </Section>
        <Section
          title="Top link-building opportunities"
          hint="Sites linking to competitors but not to you."
        >
          <GapTable
            gap={data.gap}
            targets={data.gap_targets}
            rows={data.rows}
            nav={nav}
            onOrder={onOrder}
            unavailable={data.gap_unavailable}
          />
        </Section>
      </div>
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
  const onPick = (list: string[]): void => nav.setFilters({ vs: list.join(',') || NONE })
  const order = useOrdering(slug)
  return (
    <div className="flex flex-col gap-4">
      {isError && (
        <p role="alert" className="mb-3 text-[13px]" style={{ color: NEG }}>
          {explorerErrorMessage(error)}
        </p>
      )}
      <DataState
        isLoading={isLoading}
        skeleton={<BacklinksSkeleton />}
        isEmpty={!isError && !data?.rows.length}
        emptyTitle="No backlink data yet"
        emptyHint="Once your site\u2019s backlinks are fetched, the comparison appears here."
      >
        {data && <Body data={data} nav={nav} slug={slug} onPick={onPick} onOrder={order.open} />}
      </DataState>
      {order.sheet}
    </div>
  )
}
