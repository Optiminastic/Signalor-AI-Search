'use client'

import { useState } from 'react'

import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { DataState } from '@/features/catalyst/components/DataState'
import { DomainTypeLabel } from '@/features/catalyst/components/overview/DomainTypeLabel'
import { SitesSkeleton } from '@/features/catalyst/components/skeletons/SitesSkeleton'
import { GREEN, NEG } from '@/features/catalyst/constants'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCitationGaps, useSetGapStatus } from '@/hooks/useCitationGaps'
import type { RequestAllowance } from '@/lib/api/backlink-requests'
import type { Listing } from '@/lib/api/marketplace'
import type { CitationGap, CitationGaps } from '@/lib/api/prompts'
import { X } from '@/lib/icons'

import { FirstOffpageWinsCard } from './FirstOffpageWinsCard'
import {
  ALL_SITES,
  filterGaps,
  gapCategory,
  type GapCategoryFilter as Filter,
} from './gap-categories'
import { GapCategoryFilter } from './GapCategoryFilter'
import { GapEvidence, GapOffer, GapSite } from './GapOffer'
import { OrderSheet } from './marketplace/OrderSheet'
import { useBrandSite } from './marketplace/useBrandSite'
import { Pager } from './Pager'
import { RequestBacklink } from './RequestBacklink'
import { RequestNote } from './RequestNote'
import { SuggestedRow } from './SuggestedRow'

function LiveBadge(): JSX.Element {
  return (
    <span
      className="text-[11px] font-semibold"
      style={{ color: GREEN }}
      title="Signalor found your brand on this site"
    >
      Live · verified
    </span>
  )
}

/** Hide a site you won't pursue, or bring a hidden one back. */
function HideButton({ gap, slug }: { gap: CitationGap; slug: string | undefined }): JSX.Element {
  const { setStatus, isSaving } = useSetGapStatus(slug)
  const hidden = gap.status === 'dismissed'
  return (
    <button
      type="button"
      disabled={isSaving}
      onClick={() => setStatus(gap.domain, hidden ? 'identified' : 'dismissed')}
      aria-label={hidden ? `Show ${gap.domain} again` : `Hide ${gap.domain}`}
      title={hidden ? 'Show in the list again' : 'Hide this site'}
      className="flex h-[26px] items-center gap-1 rounded-sm px-1.5 text-[11.5px] text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] disabled:opacity-50"
    >
      {hidden ? 'Unhide' : <X size={14} />}
    </button>
  )
}

/** The kind of site this is, once it has been sorted into one of the 13 categories. */
function GapKind({ gap }: { gap: CitationGap }): JSX.Element | null {
  const category = gapCategory(gap)
  return category ? (
    <span className="mt-0.5 block">
      <DomainTypeLabel category={category} />
    </span>
  ) : null
}

interface GapRowProps {
  gap: CitationGap
  slug: string | undefined
  allowance: RequestAllowance
  onOrder: (listing: Listing) => void
}

function GapRow({ gap, slug, allowance, onOrder }: GapRowProps): JSX.Element {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--cat-border)] py-3 last:border-0">
      <span className="min-w-0 flex-1">
        <GapSite gap={gap} />
        <GapKind gap={gap} />
        <span className="mt-0.5 block text-[11.5px] text-[var(--cat-ink-3)]">
          Cited in {gap.prompts_won} of your prompts where you were missing · {gap.citations}{' '}
          citations
        </span>
        <GapEvidence gap={gap} />
      </span>
      <GapOffer gap={gap} onOrder={onOrder} />
      <RequestBacklink gap={gap} slug={slug} allowance={allowance} />
      {gap.status === 'live' ? <LiveBadge /> : <HideButton gap={gap} slug={slug} />}
    </li>
  )
}

/**
 * The domains engines cite instead of you.
 *
 * The strongest signal in the product because it is observed: these are the
 * exact sources returned when an engine answered a tracked prompt and did not
 * mention the brand. For a brand with no authority, getting into these pages
 * beats publishing more of your own.
 */
export function CitationGapsPanel(): JSX.Element {
  const { isLoading: projectLoading } = useActiveProject()
  const { slug, brandUrl, brandHost } = useBrandSite()
  const { data, isLoading, isError } = useCitationGaps(slug)
  const [ordering, setOrdering] = useState<Listing | null>(null)

  return (
    <>
      <FirstOffpageWinsCard />
      <Card>
        <CardHead title="Citation gaps" />
        <DataState
          isLoading={projectLoading || isLoading}
          skeleton={<SitesSkeleton />}
          isError={isError}
          isEmpty={!data || data.targets.length === 0}
          emptyTitle="No citation gaps found"
          emptyHint="Once prompts have run, the domains cited instead of you appear here."
        >
          {data && <GapsBody data={data} slug={slug} onOrder={setOrdering} />}
        </DataState>
        {ordering && (
          <OrderSheet
            listing={ordering}
            slug={slug}
            brandUrl={brandUrl}
            brandHost={brandHost}
            balance={data?.balance ?? 0}
            onClose={() => setOrdering(null)}
            onPlaced={() => setOrdering(null)}
          />
        )}
      </Card>
    </>
  )
}

interface GapsBodyProps {
  data: CitationGaps
  slug: string | undefined
  onOrder: (listing: Listing) => void
}

function GapStats({ data }: { data: CitationGaps }): JSX.Element {
  const rivals = data.targets.filter(t => t.competitors_named.length > 0).length
  const sellable = data.targets.filter(t => t.offer).length
  const stats = [
    { label: 'Sites cited instead of you', value: data.summary.total, color: NEG },
    { label: 'Where AI recommended a competitor', value: rivals, color: 'var(--cat-ink)' },
    { label: 'We can place you on', value: sellable, color: GREEN },
  ]
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {stats.map(s => (
        <div key={s.label} className="rounded-xl border border-[var(--cat-card-border)] px-4 py-3">
          <span className="block text-[22px] font-semibold tabular-nums" style={{ color: s.color }}>
            {s.value}
          </span>
          <span className="text-[12px] text-[var(--cat-ink-2)]">{s.label}</span>
        </div>
      ))}
    </div>
  )
}

function HiddenToggle({
  count,
  open,
  onToggle,
}: {
  count: number
  open: boolean
  onToggle: () => void
}): JSX.Element | null {
  if (count === 0) return null
  return (
    <button
      type="button"
      onClick={onToggle}
      className="mt-2 text-[12px] font-medium text-[var(--cat-ink-2)] underline-offset-2 hover:underline"
    >
      {open ? 'Hide hidden sites' : `Show hidden sites (${count})`}
    </button>
  )
}

const GAPS_PAGE_SIZE = 25

interface GapListProps {
  rows: CitationGap[]
  data: CitationGaps
  /** Similar marketplace sites are suggestions for the whole list, not for one site type. */
  showSimilar: boolean
  slug: string | undefined
  onOrder: (listing: Listing) => void
}

/** One page of gaps, then the marketplace's similar sites we could place you on. */
function GapList({ rows, data, showSimilar, slug, onOrder }: GapListProps): JSX.Element {
  return (
    <ul className="mt-1">
      {rows.map(gap => (
        <GapRow
          key={gap.domain}
          gap={gap}
          slug={slug}
          allowance={data.requests}
          onOrder={onOrder}
        />
      ))}
      {(showSimilar ? data.similar_offers : []).map(listing => (
        <SuggestedRow
          key={listing.id}
          listing={listing}
          basis={data.similar_basis}
          onOrder={onOrder}
        />
      ))}
    </ul>
  )
}

function GapsBody({ data, slug, onOrder }: GapsBodyProps): JSX.Element {
  const [showHidden, setShowHidden] = useState(false)
  const [page, setPage] = useState(1)
  const [kind, setKind] = useState<Filter>(ALL_SITES)
  const inKind = filterGaps(data.targets, kind)
  const hidden = inKind.filter(g => g.status === 'dismissed')
  const shown = inKind.filter(g => g.status !== 'dismissed')
  const rows = [...shown, ...(showHidden ? hidden : [])]
  const pageRows = rows.slice((page - 1) * GAPS_PAGE_SIZE, page * GAPS_PAGE_SIZE)
  const selectKind = (next: Filter): void => {
    setKind(next)
    setPage(1)
  }
  return (
    <>
      <GapStats data={data} />
      <GapCategoryFilter gaps={data.targets} value={kind} onChange={selectKind} />
      <p className="mt-3 text-[12px] text-[var(--cat-ink-3)]">
        These sites were cited in AI answers to your prompts that didn&apos;t mention you. Getting
        onto them feeds those answers directly. Sites marked “Live” now mention your brand; Signalor
        checks this automatically.
      </p>
      <RequestNote allowance={data.requests} />
      <GapList
        rows={pageRows}
        data={data}
        showSimilar={kind === ALL_SITES}
        slug={slug}
        onOrder={onOrder}
      />
      <Pager page={page} pageSize={GAPS_PAGE_SIZE} total={rows.length} onPage={setPage} />
      <HiddenToggle
        count={hidden.length}
        open={showHidden}
        onToggle={() => setShowHidden(v => !v)}
      />
    </>
  )
}
