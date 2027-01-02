import { TransitionLink } from '@/components/TransitionLink'
import { YOU_COLOR } from '@/features/catalyst/competitor-analysis'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { BrandScore } from '@/features/catalyst/components/competitors/BrandScore'
import { YouBadge } from '@/features/catalyst/components/prompt-tracker/detail/overview/YouBadge'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { CompetitorSummary } from '@/lib/api/competitor-analysis'

/** Prompts listed on the card; the rest are counted. */
const MAX_PROMPTS = 4

/** The prompts where a competitor is named in more answers than you, and which one. */
function BehindList({ data }: { data: CompetitorSummary }): JSX.Element {
  const brandPath = useBrandPath()
  const more = data.behind_on.length - MAX_PROMPTS
  if (data.behind_on.length === 0) {
    return (
      <p className="mt-2 text-[12.5px] text-[var(--cat-ink-3)]">
        No competitor is named in more responses than you on any prompt.
      </p>
    )
  }
  return (
    <ul className="mt-2">
      {data.behind_on.slice(0, MAX_PROMPTS).map(prompt => {
        const rival = data.competitors.find(c => c.id === prompt.competitor_id)
        if (!rival) return null
        return (
          <li key={prompt.id} className="border-t border-[var(--cat-border)]">
            <TransitionLink
              href={`${brandPath(`competitors/${rival.id}`)}?tab=gap`}
              className="flex items-center justify-between gap-4 py-2 text-[12.5px] text-[var(--cat-ink)] hover:underline"
            >
              <span className="line-clamp-2 min-w-0">{prompt.text}</span>
              <span className="flex max-w-[40%] shrink-0 items-center gap-1.5">
                <BrandFavicon domain={rival.domain} name={rival.name} color="#111827" size={16} />
                <span className="truncate">{rival.name}</span>
              </span>
            </TransitionLink>
          </li>
        )
      })}
      {more > 0 && (
        <li className="border-t border-[var(--cat-border)] pt-2 text-[12.5px] text-[var(--cat-ink-3)]">
          And {more} more
        </li>
      )}
    </ul>
  )
}

/** Your brand, wider than the others: your score and the prompts you are losing. */
export function OwnBrandCard({ data }: { data: CompetitorSummary }): JSX.Element {
  return (
    <section className="cat-card-edge grid grid-cols-[minmax(0,1fr)] gap-6 rounded-2xl border border-[rgba(224,74,61,.4)] bg-[var(--cat-card)] p-5 @2xl:col-span-2 @2xl:grid-cols-2 @2xl:gap-8">
      <BrandScore
        brand={data.you}
        answers={data.based_on.answers}
        color={YOU_COLOR}
        badge={<YouBadge />}
      />
      <div className="min-w-0">
        <h2 className="text-[13px] font-semibold text-[var(--cat-ink)]">
          Prompts where a competitor is ahead of you
        </h2>
        <BehindList data={data} />
      </div>
    </section>
  )
}
