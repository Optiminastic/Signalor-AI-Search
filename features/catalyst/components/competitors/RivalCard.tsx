import { TransitionLink } from '@/components/TransitionLink'
import { plural } from '@/features/catalyst/competitor-analysis'
import { BrandScore } from '@/features/catalyst/components/competitors/BrandScore'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { CompetitorSummary, SummaryBrand } from '@/lib/api/competitor-analysis'

function distance(brand: SummaryBrand, you: SummaryBrand): string | undefined {
  if (brand.visibility === null || you.visibility === null) return undefined
  const gap = Math.round(brand.visibility) - Math.round(you.visibility)
  if (gap === 0) return 'Level with you'
  return `${plural(Math.abs(gap), 'pt')} ${gap > 0 ? 'ahead of' : 'behind'} you`
}

/** One competitor. The whole card opens its analysis. */
export function RivalCard({
  brand,
  data,
}: {
  brand: SummaryBrand
  data: CompetitorSummary
}): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <article className="cat-card-edge group relative flex min-w-0 flex-col rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5 transition-shadow focus-within:ring-2 focus-within:ring-[var(--cat-ink-3)] hover:shadow-[0_4px_16px_rgba(16,24,40,0.09)]">
      <BrandScore
        brand={brand}
        answers={data.based_on.answers}
        color="var(--cat-ink)"
        note={distance(brand, data.you)}
      />
      <div className="mt-auto pt-3.5">
        <div className="flex items-center justify-between gap-3 border-t border-[var(--cat-border)] pt-3 text-[12.5px] text-[var(--cat-ink)]">
          <span>
            {brand.ahead_on === 0
              ? 'Never ahead of you'
              : `Ahead of you on ${plural(brand.ahead_on, 'prompt')}`}
          </span>
          <TransitionLink
            href={brandPath(`competitors/${brand.id}`)}
            aria-label={`Open ${brand.name}'s analysis`}
            className="shrink-0 font-medium text-[#2f6bd8] outline-none group-hover:underline after:absolute after:inset-0 dark:text-[#8ab4ff]"
          >
            Open analysis
          </TransitionLink>
        </div>
      </div>
    </article>
  )
}
