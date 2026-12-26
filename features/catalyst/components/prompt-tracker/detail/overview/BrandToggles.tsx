'use client'

import { YouBadge } from '@/features/catalyst/components/prompt-tracker/detail/overview/YouBadge'
import type { TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import { brandColor } from '@/features/catalyst/prompt-trend'
import { Check } from '@/lib/icons'

interface BrandTogglesProps {
  brands: TrackedBrand[]
  /** Indexes into `brands` that are charted. */
  shown: Set<number>
  onToggle: (index: number) => void
}

/** A chip per tracked brand; ticking one adds its line to both charts. */
export function BrandToggles({ brands, shown, onToggle }: BrandTogglesProps): JSX.Element {
  return (
    <div className="flex flex-wrap gap-2.5" role="group" aria-label="Brands on the charts">
      {brands.map((brand, i) => {
        const on = shown.has(i)
        const color = brandColor(i)
        return (
          <button
            key={`${brand.name}-${brand.domain}`}
            type="button"
            role="checkbox"
            aria-checked={on}
            onClick={() => onToggle(i)}
            className="flex items-center gap-2.5 rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-3 py-1.5 text-[13.5px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)]"
          >
            <span
              aria-hidden
              className="flex h-4 w-4 items-center justify-center rounded-[4px] border"
              style={{
                backgroundColor: on ? color : 'transparent',
                borderColor: on ? color : 'var(--cat-ink-3)',
              }}
            >
              {on && <Check size={12} strokeWidth={3} className="text-white" />}
            </span>
            {brand.name}
            {brand.isBrand && <YouBadge />}
          </button>
        )
      })}
    </div>
  )
}
