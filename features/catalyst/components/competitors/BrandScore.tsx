import { percent, plural } from '@/features/catalyst/competitor-analysis'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import type { SummaryBrand } from '@/lib/api/competitor-analysis'

interface BrandScoreProps {
  brand: SummaryBrand
  answers: number
  color: string
  badge?: JSX.Element
  /** Shown at the right of the counts line. */
  note?: string
}

/** A brand's name and its AI visibility: the number, a bar and the count behind it. */
export function BrandScore({ brand, answers, color, badge, note }: BrandScoreProps): JSX.Element {
  return (
    <div className="min-w-0">
      <div className="flex min-w-0 items-center gap-3">
        <BrandFavicon domain={brand.domain} name={brand.name} color={color} size={34} />
        <div className="min-w-0">
          <p className="flex items-center gap-2">
            <span className="truncate text-[14px] font-semibold text-[var(--cat-ink)]">
              {brand.name}
            </span>
            {badge}
          </p>
          <p className="truncate text-[12.5px] text-[var(--cat-ink-3)]">{brand.domain}</p>
        </div>
      </div>
      <p className="mt-4 text-[12.5px] text-[var(--cat-ink-3)]">
        <b className="mr-1.5 text-[28px] font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
          {percent(brand.visibility)}
        </b>
        AI visibility
      </p>
      <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--cat-track)]">
        <div
          className="cat-fill h-full rounded-full"
          style={{ width: `${brand.visibility ?? 0}%`, background: color }}
        />
      </div>
      <p className="mt-2 flex flex-wrap justify-between gap-x-3 text-[12.5px] text-[var(--cat-ink-3)] tabular-nums">
        <span>
          Named in {brand.naming} of {plural(answers, 'response')}
        </span>
        {note && <span>{note}</span>}
      </p>
    </div>
  )
}
