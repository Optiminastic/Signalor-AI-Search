import type { ReactNode } from 'react'

import {
  sitePlacements,
  type Placement,
} from '@/features/catalyst/components/actions/offpage-sites'
import { MatchTag } from '@/features/catalyst/components/backlinks/GapMatch'
import { GetPlacedLink } from '@/features/catalyst/components/backlinks/GetPlacedLink'
import { formatCredits } from '@/features/catalyst/components/backlinks/marketplace/marketplace-format'
import { RequestBacklink } from '@/features/catalyst/components/backlinks/RequestBacklink'
import { SitePill } from '@/features/catalyst/components/SitePill'
import type { RequestAllowance } from '@/lib/api/backlink-requests'
import type { CitationGap } from '@/lib/api/prompts'

/** Columns once there is room; below that, the site, then its option beside the action. */
const COLUMNS =
  'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_96px_72px_156px]'
const WIDE = 'hidden text-right tabular-nums @3xl:block'

function Head(): JSX.Element {
  return (
    <div
      className={`${COLUMNS} border-b border-[var(--cat-border)] py-2.5 text-[12px] text-[var(--cat-ink-3)]`}
    >
      <span className="hidden @3xl:block">AI used</span>
      <span className="hidden @3xl:block">You can get</span>
      <span className={WIDE}>Site authority</span>
      <span className={WIDE}>Credits</span>
      <span className="col-span-2 @3xl:hidden">Sites AI used, and what you can get</span>
    </div>
  )
}

/** The match, with the site's name only when it isn't the one AI used. */
function Offer({ tier, listing }: Placement): JSX.Element {
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        {tier === 'similar' && listing && <SitePill domain={listing.domain} />}
        <MatchTag tier={tier} />
      </div>
      {listing && (
        <p className="mt-1 text-[12px] text-[var(--cat-ink-3)] @3xl:hidden">
          {listing.authority !== null && `Site authority ${listing.authority} · `}
          {formatCredits(listing.credits)}
        </p>
      )}
    </div>
  )
}

interface OffpageRowProps {
  gap: CitationGap
  slug: string | undefined
  allowance: RequestAllowance
  /** Shown under the site, such as the kind of site it is. */
  children?: ReactNode
}

/** A site AI used and what we can get for it, one line per option. */
export function OffpageRow({ gap, slug, allowance, children }: OffpageRowProps): JSX.Element {
  return (
    <li className="flex flex-col gap-3 py-3">
      {sitePlacements(gap).map(({ tier, listing }, i) => (
        <div key={tier} className={COLUMNS}>
          <div className={i > 0 ? 'hidden @3xl:block' : 'col-span-2 min-w-0 @3xl:col-span-1'}>
            {i === 0 && <SitePill domain={gap.domain} />}
            {i === 0 && children}
          </div>
          <Offer tier={tier} listing={listing} />
          <span className={`${WIDE} text-[13px] font-semibold`}>{listing?.authority}</span>
          <span className={`${WIDE} text-[13px]`}>
            {listing ? listing.credits.toLocaleString('en-US') : gap.can_request && 'Free'}
          </span>
          <div className="flex justify-end">
            {listing ? (
              <GetPlacedLink listing={listing} />
            ) : (
              <RequestBacklink gap={gap} slug={slug} allowance={allowance} />
            )}
          </div>
        </div>
      ))}
    </li>
  )
}

interface OffpageTableProps {
  sites: CitationGap[]
  slug: string | undefined
  allowance: RequestAllowance
  /** What to show under each site. */
  underSite?: (gap: CitationGap) => ReactNode
}

/** The top cited sites, each with how to get onto it. */
export function OffpageTable(props: OffpageTableProps): JSX.Element {
  const { sites, slug, allowance, underSite } = props
  return (
    <div className="@container">
      <Head />
      <ul className="divide-y divide-[var(--cat-border)]">
        {sites.map(gap => (
          <OffpageRow key={gap.domain} gap={gap} slug={slug} allowance={allowance}>
            {underSite?.(gap)}
          </OffpageRow>
        ))}
      </ul>
    </div>
  )
}
