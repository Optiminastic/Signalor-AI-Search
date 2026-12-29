'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { ShoppingSkeleton } from '@/features/catalyst/components/skeletons/ShoppingSkeleton'
import { missingReason, sourceOf } from '@/features/catalyst/signals/reviews-view-model'
import { useReviews } from '@/hooks/useReviews'
import type { Reviews } from '@/lib/api/reviews'

import { ProductRatingsCard } from './ProductRatingsCard'
import { ReviewsCard } from './ReviewsCard'
import { ReviewsSummaryStrip } from './ReviewsSummaryStrip'
import { ReviewsToolbar } from './ReviewsToolbar'
import { SourceCard } from './SourceCard'

function Body({ data }: { data: Reviews }): JSX.Element {
  if (!data.configured) {
    return (
      <section className={`${PLAN_CARD} p-6 text-center`}>
        <p className="text-[14px] font-semibold text-[var(--cat-ink)]">Reviews aren’t set up</p>
        <p className="mt-1 text-[12.5px] text-[var(--cat-ink-3)]">
          DataForSEO isn’t configured on this server, so no reviews have been fetched.
        </p>
      </section>
    )
  }
  return (
    <div className="flex flex-col gap-4">
      <ReviewsSummaryStrip data={data} />
      <div className="grid gap-4 lg:grid-cols-2">
        <SourceCard
          kind="google"
          source={sourceOf(data, 'google')}
          missing={missingReason(data, 'google')}
        />
        <SourceCard
          kind="trustpilot"
          source={sourceOf(data, 'trustpilot')}
          missing={missingReason(data, 'trustpilot')}
        />
      </div>
      <ReviewsCard data={data} />
      <ProductRatingsCard ratings={data.product_ratings} />
    </div>
  )
}

/** Shopping > Reviews: Google and Trustpilot ratings, reviews needing a reply, and product ratings. */
export function ReviewsView(): JSX.Element {
  const { data, isLoading, isError, running, refresh, refreshError } = useReviews()
  return (
    <div className="flex flex-col gap-4 pb-6">
      <DataState
        isLoading={isLoading}
        skeleton={<ShoppingSkeleton />}
        isError={isError}
        isEmpty={!data}
        emptyTitle="No reviews yet"
      >
        {data ? (
          <>
            <ReviewsToolbar data={data} running={running} onRefresh={refresh} />
            {refreshError ? (
              <p role="alert" className="text-[12.5px] text-[#b91c1c] dark:text-[#f87171]">
                {refreshError}
              </p>
            ) : null}
            <Body data={data} />
          </>
        ) : null}
      </DataState>
    </div>
  )
}
