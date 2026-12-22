import { shortDate, sourceLabel } from '@/features/catalyst/signals/reviews-view-model'
import type { ReviewItem } from '@/lib/api/reviews'
import { ArrowUpRight } from '@/lib/icons'

interface ReviewListProps {
  reviews: ReviewItem[]
  empty: string
}

function Meta({ review }: { review: ReviewItem }): JSX.Element {
  const stars = review.rating
    ? `${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}`
    : 'No rating'
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-[11.5px] text-[var(--cat-ink-3)]">
      <span
        className="text-[#b45309] dark:text-[#fbbf24]"
        aria-label={`${review.rating ?? 0} stars`}
      >
        {stars}
      </span>
      <span>{sourceLabel(review.source)}</span>
      <span>{review.author || 'Anonymous'}</span>
      <span>{shortDate(review.posted_at)}</span>
      {review.verified ? <span>Verified</span> : null}
    </p>
  )
}

/** Reviews as plain text (third-party content), newest first, each linking to the original. */
export function ReviewList({ reviews, empty }: ReviewListProps): JSX.Element {
  if (reviews.length === 0)
    return <p className="px-4 pb-4 text-[12.5px] text-[var(--cat-ink-3)]">{empty}</p>
  return (
    <ul className="flex flex-col divide-y divide-[var(--cat-card-border)]">
      {reviews.map((r, i) => (
        <li key={`${r.source}-${r.url}-${i}`} className="flex flex-col gap-1 px-4 py-3">
          <Meta review={r} />
          {r.title ? (
            <p className="text-[13px] font-medium text-[var(--cat-ink)]">{r.title}</p>
          ) : null}
          <p className="text-[13px] text-[var(--cat-ink-2)]">{r.text || 'No text.'}</p>
          {r.replied && r.reply_excerpt ? (
            <p className="border-l-2 border-[var(--cat-card-border)] pl-2 text-[12px] text-[var(--cat-ink-3)]">
              Your reply: {r.reply_excerpt}
            </p>
          ) : null}
          {r.url ? (
            <a
              href={r.url}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1 self-start text-[12px] text-[var(--cat-ink-3)] hover:underline"
            >
              {r.needs_reply ? 'Reply on ' : 'Open on '}
              {sourceLabel(r.source)} <ArrowUpRight size={12} aria-hidden />
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
