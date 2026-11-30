'use client'

import { useState } from 'react'

import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import type { Reviews } from '@/lib/api/reviews'

import { ReviewList } from './ReviewList'

type Tab = 'needs' | 'recent'
type SourceFilter = 'all' | 'google' | 'trustpilot'

const SOURCES: { value: SourceFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'google', label: 'Google' },
  { value: 'trustpilot', label: 'Trustpilot' },
]

/** "Needs a reply" (2 stars or fewer, unanswered) and "Recent reviews", filterable by source. */
export function ReviewsCard({ data }: { data: Reviews }): JSX.Element {
  const [tab, setTab] = useState<Tab>(data.needs_reply.length ? 'needs' : 'recent')
  const [source, setSource] = useState<SourceFilter>('all')
  const rows = (tab === 'needs' ? data.needs_reply : data.recent).filter(
    r => source === 'all' || r.source === source,
  )
  const tabs = [
    { value: 'needs' as const, label: 'Needs a reply', count: data.needs_reply.length },
    { value: 'recent' as const, label: 'Recent reviews', count: data.recent.length },
  ]
  const empty =
    tab === 'needs'
      ? 'Nothing needs a reply. Every recent bad review has an answer.'
      : 'No reviews fetched yet.'
  return (
    <section aria-label="Reviews" className={PLAN_CARD}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <Segmented label="Reviews" options={tabs} value={tab} onChange={setTab} />
        <Segmented label="Source" options={SOURCES} value={source} onChange={setSource} />
      </div>
      <ReviewList reviews={rows} empty={empty} />
    </section>
  )
}
