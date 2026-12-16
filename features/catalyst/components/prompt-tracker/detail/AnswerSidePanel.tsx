'use client'

import { BrandName } from '@/features/catalyst/components/prompt-tracker/detail/PromptStatsCard'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { presenceLabel, type AnswerBrand } from '@/features/catalyst/prompt-answer-brands'
import type { Citation } from '@/features/catalyst/prompt-tracker-data'

function BrandRow({ brand }: { brand: AnswerBrand }): JSX.Element {
  const absent = !brand.mentioned && !brand.cited
  return (
    <li className="flex items-center justify-between gap-3 border-t border-[var(--cat-border)] py-3 first:border-t-0">
      <BrandName name={brand.name} domain={brand.domain} isBrand={brand.isBrand} muted={absent} />
      <span className="flex shrink-0 items-baseline gap-2 text-[13px]">
        {brand.rank !== null && (
          <span className="font-semibold text-[var(--cat-ink)] tabular-nums">#{brand.rank}</span>
        )}
        <span className="text-[var(--cat-ink-3)]">{presenceLabel(brand)}</span>
      </span>
    </li>
  )
}

function SourceRow({ citation }: { citation: Citation }): JSX.Element {
  return (
    <li>
      <a
        href={citation.url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="flex min-w-0 items-center gap-2.5 rounded-md py-1.5 text-[13px] text-[var(--cat-ink-2)] transition-colors hover:text-[var(--cat-ink)]"
      >
        <SiteFavicon domain={citation.domain} size={16} title={citation.domain} />
        <span className="truncate">{citation.title || citation.domain}</span>
      </a>
    </li>
  )
}

interface AnswerSidePanelProps {
  brands: AnswerBrand[]
  citations: Citation[]
}

/** Brands in this answer (ranked) and the sources it cited. */
export function AnswerSidePanel({ brands, citations }: AnswerSidePanelProps): JSX.Element {
  const named = brands.filter(b => b.mentioned).length
  return (
    <div className="space-y-8">
      <div>
        <h4 className="flex items-baseline gap-2 text-[14px] font-semibold text-[var(--cat-ink)]">
          Brands in this answer
          <span className="text-[12.5px] font-normal text-[var(--cat-ink-3)] tabular-nums">
            {named} of {brands.length} mentioned
          </span>
        </h4>
        <ul className="mt-2">
          {brands.map(brand => (
            <BrandRow key={`${brand.name}-${brand.domain}`} brand={brand} />
          ))}
        </ul>
      </div>
      <div>
        <h4 className="flex items-baseline gap-2 text-[14px] font-semibold text-[var(--cat-ink)]">
          Sources
          <span className="text-[12.5px] font-normal text-[var(--cat-ink-3)] tabular-nums">
            {citations.length}
          </span>
        </h4>
        {citations.length === 0 ? (
          <p className="mt-2 text-[12.5px] text-[var(--cat-ink-3)]">
            This answer cited no sources.
          </p>
        ) : (
          <ul className="mt-2">
            {citations.map(citation => (
              <SourceRow key={citation.url} citation={citation} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
