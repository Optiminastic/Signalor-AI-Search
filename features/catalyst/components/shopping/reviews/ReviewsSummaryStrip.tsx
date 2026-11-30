import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { StatCell } from '@/features/catalyst/components/StatCell'
import { ratingChange, ratingText, sourceOf } from '@/features/catalyst/signals/reviews-view-model'
import type { Reviews, ReviewSourceKind } from '@/lib/api/reviews'

function ratingCell(
  data: Reviews,
  kind: ReviewSourceKind,
  label: string,
): Parameters<typeof StatCell>[0] {
  const latest = sourceOf(data, kind)?.latest
  return {
    label: `${label} rating`,
    help: `Your overall ${label} rating, out of 5.`,
    value: ratingText(latest?.rating),
    footer:
      ratingChange(latest?.rating_change) ??
      (latest?.total_reviews ? `${latest.total_reviews} reviews` : 'no rating yet'),
  }
}

function replyRate(data: Reviews): string {
  const rates = data.sources
    .map(s => s.latest?.reply_rate)
    .filter((r): r is number => r !== null && r !== undefined)
  return rates.length ? `${Math.round(rates.reduce((a, b) => a + b, 0) / rates.length)}%` : '-'
}

/** Google rating, Trustpilot rating, reviews needing a reply, and how often you reply. */
export function ReviewsSummaryStrip({ data }: { data: Reviews }): JSX.Element {
  const cells = [
    ratingCell(data, 'google', 'Google'),
    ratingCell(data, 'trustpilot', 'Trustpilot'),
    {
      label: 'Need a reply',
      help: 'Reviews of 2 stars or fewer with no reply from you, in the newest reviews fetched.',
      value: String(data.needs_reply.length),
      footer: data.needs_reply.length ? 'reply to these first' : 'all caught up',
    },
    {
      label: 'Reply rate',
      help: 'Share of the newest reviews that have a reply from you, averaged across sources.',
      value: replyRate(data),
      footer: 'of recent reviews',
    },
  ]
  return (
    <section
      aria-label="Review totals"
      className={`${PLAN_CARD} grid divide-[var(--cat-card-border)] sm:grid-cols-2 sm:divide-x xl:grid-cols-4`}
    >
      {cells.map(c => (
        <StatCell key={c.label} {...c} />
      ))}
    </section>
  )
}
