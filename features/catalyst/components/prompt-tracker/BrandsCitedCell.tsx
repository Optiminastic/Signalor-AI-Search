import { Favicon } from '@/components/Favicon'
import { citedBrands } from '@/features/catalyst/components/prompt-tracker/cited-brands'
import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'

interface BrandsCitedCellProps {
  results: PromptEngineResult[]
}

/** An overlapping stack of logos for the brands engines cited on this prompt; your own is edged in red. */
export function BrandsCitedCell({ results }: BrandsCitedCellProps): JSX.Element {
  const { shown, more } = citedBrands(results)
  if (shown.length === 0) return <span className="text-[13px] text-[var(--cat-ink-3)]">-</span>
  return (
    <span className="flex items-center">
      <span className="flex -space-x-1.5">
        {shown.map(b => (
          <span
            key={b.domain}
            title={b.isBrand ? `${b.domain} (you)` : b.domain}
            className={`grid size-[26px] place-items-center rounded-md border bg-[var(--cat-card)] ring-2 ring-[var(--cat-canvas)] ${
              b.isBrand ? 'z-10 border-[#e04a3d]' : 'border-[var(--cat-border)]'
            }`}
          >
            <Favicon
              url={b.domain}
              size={14}
              fallback={
                <span className="text-[10px] font-semibold text-[var(--cat-ink-3)] uppercase">
                  {b.domain.charAt(0)}
                </span>
              }
            />
          </span>
        ))}
      </span>
      {more > 0 && (
        <span className="ml-1.5 text-[11px] font-medium text-[var(--cat-ink-3)] tabular-nums">
          +{more}
        </span>
      )}
    </span>
  )
}
