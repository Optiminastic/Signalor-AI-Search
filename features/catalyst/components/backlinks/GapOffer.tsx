import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { NEG } from '@/features/catalyst/constants'
import type { CitationGap } from '@/lib/api/prompts'

/** Chips for each competitor AI recommended in the answers that cited this site. */
export function GapEvidence({ gap }: { gap: CitationGap }): JSX.Element | null {
  if (gap.competitors_named.length === 0) return null
  return (
    <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
      <span className="text-[11.5px] font-medium" style={{ color: NEG }}>
        AI recommended instead of you:
      </span>
      {gap.competitors_named.map(name => (
        <span
          key={name}
          className="rounded-md border border-[var(--cat-card-border)] bg-[var(--cat-content)] px-1.5 py-px text-[11.5px] font-medium text-[var(--cat-ink)]"
        >
          {name}
        </span>
      ))}
    </span>
  )
}

/** Logo and domain for a gap row. */
export function GapSite({ gap }: { gap: CitationGap }): JSX.Element {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <SiteFavicon domain={gap.domain} size={18} />
      <span className="truncate text-[13.5px] font-semibold text-[var(--cat-ink)]">
        {gap.domain}
      </span>
    </span>
  )
}
