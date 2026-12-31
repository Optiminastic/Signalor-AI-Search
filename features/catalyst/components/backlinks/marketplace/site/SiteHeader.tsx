import type { ReactNode } from 'react'

import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { Listing } from '@/lib/api/marketplace'
import { ExternalLink } from '@/lib/icons'

import { CitedBadge } from '../CitedBadge'
import { nicheName } from '../market-query'
import { formatTraffic } from '../marketplace-format'
import { SpamScore } from '../SpamScore'

const LOW_SPAM_MAX = 3

function spamNote(score: number | null): string {
  if (score === null) return 'Moz has no score for it'
  return score <= LOW_SPAM_MAX ? 'low' : 'higher than 3%'
}

interface StatProps {
  label: string
  note: string
  children: ReactNode
}

function Stat({ label, note, children }: StatProps): JSX.Element {
  return (
    <div className="flex flex-col gap-0.5 bg-[var(--cat-card)] px-4 py-3">
      <dt className="text-[12.5px] text-[var(--cat-ink-2)]">{label}</dt>
      <dd className="flex text-[21px] leading-7 font-semibold text-[var(--cat-ink)] tabular-nums">
        {children}
      </dd>
      <span className="text-[12px] text-[var(--cat-ink-3)]">{note}</span>
    </div>
  )
}

function Stats({ listing }: { listing: Listing }): JSX.Element {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card-border)] @2xl:grid-cols-4">
      <Stat label="DA" note="out of 100">
        {listing.authority ?? '—'}
      </Stat>
      <Stat label="DR" note="out of 100">
        {listing.domain_rating ?? '—'}
      </Stat>
      <Stat label="Traffic" note="visits a month">
        {formatTraffic(listing.traffic)}
      </Stat>
      <Stat label="Spam score" note={spamNote(listing.spam_score)}>
        <SpamScore score={listing.spam_score} />
      </Stat>
    </dl>
  )
}

/** Domain, niches and the four numbers a buyer compares. */
export function SiteHeader({ listing }: { listing: Listing }): JSX.Element {
  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <SiteFavicon domain={listing.domain} size={40} />
        <div className="min-w-0 flex-1 basis-[190px]">
          <h2 className="flex flex-wrap items-center gap-x-2 text-[19px] font-semibold break-all text-[var(--cat-ink)]">
            {listing.domain}
            {listing.ai_cited && <CitedBadge />}
          </h2>
          <p className="text-[13px] text-[var(--cat-ink-3)]">
            {listing.niches.map(nicheName).join(', ')}
          </p>
        </div>
        <a
          href={`https://${listing.domain}`}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cat-card-border)] px-3 text-[13px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)]"
        >
          Visit site
          <ExternalLink size={14} aria-hidden />
        </a>
      </div>
      <Stats listing={listing} />
    </header>
  )
}
