import { GapOffer, GapSite } from '@/features/catalyst/components/backlinks/GapOffer'
import { RequestBacklink } from '@/features/catalyst/components/backlinks/RequestBacklink'
import type { RequestAllowance } from '@/lib/api/backlink-requests'
import type { Listing } from '@/lib/api/marketplace'
import type { CitationGap } from '@/lib/api/prompts'

interface OffpageSiteRowProps {
  gap: CitationGap
  slug: string | undefined
  allowance: RequestAllowance
  onOrder: (listing: Listing) => void
}

/** One cited site in the Actions page's Off-page section, with its order or request button. */
export function OffpageSiteRow(props: OffpageSiteRowProps): JSX.Element {
  const { gap, slug, allowance, onOrder } = props
  return (
    <li className="flex min-h-[58px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
      <span className="min-w-0 flex-1 basis-[190px]">
        <GapSite gap={gap} />
        <span className="mt-0.5 block text-[11.5px] text-[var(--cat-ink-3)]">
          AI used it for {gap.prompts_won} of your prompts without naming you
        </span>
      </span>
      <GapOffer gap={gap} onOrder={onOrder} />
      <RequestBacklink gap={gap} slug={slug} allowance={allowance} />
    </li>
  )
}
