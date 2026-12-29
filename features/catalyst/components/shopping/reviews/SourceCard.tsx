import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { Draw } from '@/features/catalyst/components/Draw'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { ratingText, sourceLabel, starRows } from '@/features/catalyst/signals/reviews-view-model'
import type { ReviewSnapshotData, ReviewSourceData, ReviewSourceKind } from '@/lib/api/reviews'
import { ArrowUpRight } from '@/lib/icons'

interface SourceCardProps {
  kind: ReviewSourceKind
  source: ReviewSourceData | undefined
  missing: string
}

function Highlights({ latest }: { latest: ReviewSnapshotData }): JSX.Element | null {
  if (latest.highlights.length === 0) return null
  return (
    <div className="flex flex-wrap gap-1.5">
      {latest.highlights.map(h => {
        const bad = /neg|bad|poor/i.test(h.assessment)
        const look = bad
          ? 'bg-[#fdecec] text-[#b91c1c] dark:bg-[#2d1515] dark:text-[#f87171]'
          : 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]'
        return (
          <span
            key={`${h.feature}-${h.assessment}`}
            className={`rounded-md px-2 py-0.5 text-[11.5px] ${look}`}
          >
            {h.feature} · {h.count}
          </span>
        )
      })}
    </div>
  )
}

function Stars({ latest }: { latest: ReviewSnapshotData }): JSX.Element {
  return (
    <ul
      className="flex flex-col gap-1.5"
      aria-label={`Star breakdown of the newest ${latest.fetched} reviews`}
    >
      {starRows(latest.breakdown).map(r => (
        <li
          key={r.stars}
          className="grid grid-cols-[28px_auto_40px] items-center justify-start gap-3 text-[12px]"
        >
          <span className="text-[var(--cat-ink-2)] tabular-nums">{r.stars}★</span>
          <TickBar value={r.share} ticks={18} showValue={false} />
          <span className="text-right text-[var(--cat-ink-3)] tabular-nums">{r.count}</span>
        </li>
      ))}
    </ul>
  )
}

function Header({
  kind,
  source,
}: {
  kind: ReviewSourceKind
  source: ReviewSourceData | undefined
}): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">{sourceLabel(kind)}</h3>
      {source?.url ? (
        <a
          href={source.url}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 text-[12px] text-[var(--cat-ink-3)] hover:underline"
        >
          View page <ArrowUpRight size={12} aria-hidden />
        </a>
      ) : null}
    </div>
  )
}

/** One review source: overall rating, the star breakdown of recent reviews, and Google's highlights. */
export function SourceCard({ kind, source, missing }: SourceCardProps): JSX.Element {
  // A source with no reviews and no rating says so, never "- / 5" over a row of zeros.
  const latest =
    source?.latest && (source.latest.fetched > 0 || source.latest.rating !== null)
      ? source.latest
      : undefined
  return (
    <section
      aria-label={`${sourceLabel(kind)} reviews`}
      className={`${PLAN_CARD} flex flex-col gap-3 p-4`}
    >
      <Header kind={kind} source={source} />
      {latest ? (
        <>
          <p className="text-[13px] text-[var(--cat-ink-2)]">
            <strong className="text-[28px] font-normal text-[var(--cat-ink)] tabular-nums">
              {ratingText(latest.rating)}
            </strong>{' '}
            / 5{latest.total_reviews ? ` · ${latest.total_reviews} reviews` : ''}
            {latest.recent_avg !== null ? ` · last 90 days ${latest.recent_avg.toFixed(1)}` : ''}
          </p>
          <Draw name={`stars-${kind}`}>
            <Stars latest={latest} />
          </Draw>
          <Highlights latest={latest} />
        </>
      ) : (
        <p className="text-[12.5px] text-[var(--cat-ink-3)]">{missing}</p>
      )}
    </section>
  )
}
