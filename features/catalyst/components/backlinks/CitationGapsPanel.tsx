'use client'

import { useState } from 'react'

import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { DataState } from '@/features/catalyst/components/DataState'
import { GREEN, NEG, YELLOW } from '@/features/catalyst/constants'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCitationGaps, useSetGapStatus } from '@/hooks/useCitationGaps'
import type { Listing } from '@/lib/api/marketplace'
import type { CitationGap, CitationGaps, CitationGapStatus } from '@/lib/api/prompts'

import { GapEvidence, GapOffer, GapSite } from './GapOffer'
import { OrderSheet } from './marketplace/OrderSheet'
import { useBrandSite } from './marketplace/useBrandSite'
import { SimilarOffers } from './SimilarOffers'

const STATUS: Record<CitationGapStatus, { label: string; color: string }> = {
  identified: { label: 'To pitch', color: 'var(--cat-ink-3)' },
  pitched: { label: 'Pitched', color: YELLOW },
  live: { label: 'Live', color: GREEN },
  dismissed: { label: 'Not pursuing', color: 'var(--cat-ink-3)' },
}

function StatusControl({ gap, slug }: { gap: CitationGap; slug: string | undefined }): JSX.Element {
  const { setStatus, isSaving } = useSetGapStatus(slug)

  // "live" is derived from a presence check, so it is shown but never offered.
  if (gap.status === 'live') {
    return (
      <span className="text-[11px] font-semibold" style={{ color: GREEN }}>
        Live · verified
      </span>
    )
  }
  return (
    <select
      aria-label={`Outreach status for ${gap.domain}`}
      value={gap.status}
      disabled={isSaving}
      onChange={e =>
        setStatus(gap.domain, e.target.value as 'identified' | 'pitched' | 'dismissed')
      }
      className="h-[26px] rounded-sm border border-[var(--cat-border)] bg-[var(--cat-card)] px-1.5 text-[11px] text-[var(--cat-ink-2)]"
    >
      <option value="identified">To pitch</option>
      <option value="pitched">Pitched</option>
      <option value="dismissed">Not pursuing</option>
    </select>
  )
}

interface GapRowProps {
  gap: CitationGap
  slug: string | undefined
  onOrder: (listing: Listing) => void
}

function GapRow({ gap, slug, onOrder }: GapRowProps): JSX.Element {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--cat-border)] py-3 last:border-0">
      <span className="min-w-0 flex-1">
        <GapSite gap={gap} />
        <span className="mt-0.5 block text-[11.5px] text-[var(--cat-ink-3)]">
          Cited in {gap.prompts_won} of your prompts where you were missing · {gap.citations}{' '}
          citations
        </span>
        <GapEvidence gap={gap} />
      </span>
      <GapOffer gap={gap} onOrder={onOrder} />
      <span className="flex shrink-0 items-center gap-2">
        <span className="text-[11px] font-semibold" style={{ color: STATUS[gap.status].color }}>
          {STATUS[gap.status].label}
        </span>
        <StatusControl gap={gap} slug={slug} />
      </span>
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
    <Card>
      <CardHead title="Citation gaps" />
      <DataState
        isLoading={projectLoading || isLoading}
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

function GapsBody({ data, slug, onOrder }: GapsBodyProps): JSX.Element {
  return (
    <>
      <GapStats data={data} />
      <p className="mt-3 text-[12px] text-[var(--cat-ink-3)]">
        These sites were cited in AI answers to your prompts that didn&apos;t mention you. Getting
        onto them feeds those answers directly. “Live” is verified by search once your brand is
        found on the site.
      </p>
      <ul className="mt-1">
        {data.targets.map(gap => (
          <GapRow key={gap.domain} gap={gap} slug={slug} onOrder={onOrder} />
        ))}
      </ul>
      <SimilarOffers offers={data.similar_offers} basis={data.similar_basis} onOrder={onOrder} />
    </>
  )
}
