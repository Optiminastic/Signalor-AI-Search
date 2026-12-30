import type { ReactNode } from 'react'

import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { GREEN } from '@/features/catalyst/constants'
import type { RequestAllowance } from '@/lib/api/backlink-requests'
import type { Listing } from '@/lib/api/marketplace'
import type { CitationGap } from '@/lib/api/prompts'

import { GetPlacedLink } from './GetPlacedLink'
import { formatCredits, formatTraffic } from './marketplace/marketplace-format'
import { RequestBacklink } from './RequestBacklink'

const TIERS = {
  exact: { label: 'Exact match', hint: 'The same site AI used, ready to order' },
  similar: { label: 'Similar match', hint: 'A site on the same topic, ready to order' },
  request: { label: 'On request', hint: 'We’ll ask this site for you, free' },
}

/** How close a site we can get is to the one AI used. */
export type Tier = keyof typeof TIERS

export function MatchTag({ tier }: { tier: Tier }): JSX.Element {
  const { label, hint } = TIERS[tier]
  const ready = tier !== 'request'
  return (
    <span
      title={hint}
      className={`rounded-md px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap ${ready ? '' : 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]'}`}
      style={
        ready
          ? {
              color: `color-mix(in srgb, ${GREEN} 65%, var(--cat-ink))`,
              background: `color-mix(in srgb, ${GREEN} 14%, transparent)`,
            }
          : undefined
      }
    >
      {label}
    </span>
  )
}

function facts({ authority, traffic, credits }: Listing): string {
  return [
    authority !== null && `Authority ${authority}`,
    traffic !== null && `${formatTraffic(traffic)} monthly visits`,
    formatCredits(credits),
  ]
    .filter(Boolean)
    .join(' · ')
}

interface OptionProps {
  tier: Tier
  /** The site, when it isn't the cited one the row is already about. */
  domain?: string
  note: string
  children: ReactNode
}

/** One thing the customer can do: the match, the site it is on, and its button. */
function Option({ tier, domain, note, children }: OptionProps): JSX.Element {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="w-[104px] shrink-0">
        <MatchTag tier={tier} />
      </span>
      <span className="flex min-w-0 flex-1 basis-[170px] items-center gap-2">
        {domain && <SiteFavicon domain={domain} size={16} />}
        <span className="min-w-0">
          {domain && (
            <span className="block text-[13px] font-medium [overflow-wrap:anywhere] text-[var(--cat-ink)]">
              {domain}
            </span>
          )}
          <span className="block text-[12px] text-[var(--cat-ink-3)]">{note}</span>
        </span>
      </span>
      {children}
    </li>
  )
}

interface GapOptionsProps {
  gap: CitationGap
  slug: string | undefined
  allowance: RequestAllowance
}

/** Everything we can do about a cited site: order it, order a similar one, or ask for it. */
export function GapOptions({ gap, slug, allowance }: GapOptionsProps): JSX.Element | null {
  const { offer, similar } = gap
  const asks = !offer && (gap.can_request || gap.request !== null)
  if (!offer && !similar && !asks) return null
  return (
    <ul className="flex flex-col gap-3">
      {offer && (
        <Option tier="exact" note={facts(offer)}>
          <GetPlacedLink listing={offer} />
        </Option>
      )}
      {similar && (
        <Option tier="similar" domain={similar.domain} note={facts(similar)}>
          <GetPlacedLink listing={similar} />
        </Option>
      )}
      {asks && (
        <Option tier="request" note="We’ll ask this site for you, free">
          <RequestBacklink gap={gap} slug={slug} allowance={allowance} />
        </Option>
      )}
    </ul>
  )
}
