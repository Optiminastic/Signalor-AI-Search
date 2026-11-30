import Link from 'next/link'

import { PLAN_CARD, PLAN_TD, PLAN_TH } from '@/features/catalyst/components/plan/plan-styles'
import { ratingText } from '@/features/catalyst/signals/reviews-view-model'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { ProductRating } from '@/lib/api/reviews'

function RatingsTable({ ratings }: { ratings: ProductRating[] }): JSX.Element {
  return (
    <table className="w-full table-fixed">
      <thead>
        <tr>
          <th className={PLAN_TH}>Product</th>
          <th className={`${PLAN_TH} w-[100px] text-right`}>Rating</th>
          <th className={`${PLAN_TH} w-[110px] text-right`}>Reviews</th>
        </tr>
      </thead>
      <tbody>
        {ratings.map(r => (
          <tr key={r.url} className="border-t border-[var(--cat-card-border)]">
            <td className={`${PLAN_TD} max-w-0 truncate`}>{r.name || r.url}</td>
            <td className={`${PLAN_TD} text-right tabular-nums`}>
              {r.rating === null ? 'No rating' : `${ratingText(r.rating)}★`}
            </td>
            <td className={`${PLAN_TD} text-right text-[var(--cat-ink-2)] tabular-nums`}>
              {r.reviews_count ?? '-'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Each product's Google Shopping rating, lowest first, from the latest Google Shopping check. */
export function ProductRatingsCard({ ratings }: { ratings: ProductRating[] }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <section aria-label="Product ratings" className={PLAN_CARD}>
      <div className="flex flex-wrap items-center justify-between gap-2 p-4">
        <div>
          <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">Product ratings</h3>
          <p className="text-[12px] text-[var(--cat-ink-3)]">From Google Shopping, lowest first</p>
        </div>
        <Link
          href={`${brandPath('shopping')}?view=products`}
          className="text-[12.5px] text-[var(--cat-ink-2)] hover:underline"
        >
          Product pages
        </Link>
      </div>
      {ratings.length === 0 ? (
        <p className="px-4 pb-4 text-[12.5px] text-[var(--cat-ink-3)]">
          Run a Google Shopping check on Product pages to see product ratings.
        </p>
      ) : (
        <RatingsTable ratings={ratings} />
      )}
    </section>
  )
}
