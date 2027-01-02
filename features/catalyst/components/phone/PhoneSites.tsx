'use client'

import { useAccess } from '@/features/catalyst/components/access/useAccess'
import { offpageSites } from '@/features/catalyst/components/actions/offpage-sites'
import { PhoneRows } from '@/features/catalyst/components/phone/PhoneRows'
import { PhoneSendLink } from '@/features/catalyst/components/phone/PhoneSendLink'
import { PhoneUnlock } from '@/features/catalyst/components/phone/PhoneUnlock'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useCitationGaps } from '@/hooks/useCitationGaps'
import type { CitationGap } from '@/lib/api/prompts'

function siteLabel({ offer, similar, can_request: canRequest, request }: CitationGap): string {
  if (offer) return 'Available now'
  return similar && !canRequest && request === null ? 'Similar site' : 'On request'
}

function Site({ site }: { site: CitationGap }): JSX.Element {
  const count = site.prompts_won
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--cat-border)] bg-white">
        <SiteFavicon domain={site.domain} size={24} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15.5px] font-semibold">{site.domain}</span>
        <span className="block text-[13.5px] text-[var(--cat-ink-3)]">
          {count} {count === 1 ? 'question' : 'questions'}
        </span>
      </span>
      <span
        className={`shrink-0 rounded-lg px-2.5 py-1 text-[13px] font-semibold ${
          site.offer ? 'bg-primary/10 text-primary-ink' : 'bg-[var(--cat-hover)]'
        }`}
      >
        {siteLabel(site)}
      </span>
    </div>
  )
}

/** What to do next: unlock the rest, or order the sites on a desktop. */
function Footer({ limited }: { limited: boolean }): JSX.Element {
  const gapsPage = `${useBrandPath()('backlinks')}?tab=gaps`
  if (limited) {
    return (
      <div className="flex flex-col items-center gap-3 border-t border-[var(--cat-border)] py-4 text-center">
        <p className="text-[15px] text-[var(--cat-ink-2)]">See every site with a plan</p>
        <PhoneUnlock label="all sites" />
      </div>
    )
  }
  return (
    <div className="pt-3">
      <PhoneSendLink href={gapsPage} hint="Order or request these sites on desktop" />
    </div>
  )
}

/** The sites AI used in answers that left the brand out. Read only: ordering is on desktop. */
export function PhoneSites({ slug }: { slug: string | undefined }): JSX.Element | null {
  const limited = useAccess('cited_urls') !== 'visible'
  // No live check here: it costs a search per site.
  const { data } = useCitationGaps(slug, false)
  const sites = offpageSites(data?.targets ?? [])
  const more = limited && data ? data.summary.total - data.targets.length : 0
  if (sites.length === 0 && more <= 0) return null
  return (
    <section
      aria-labelledby="phone-sites"
      className="mx-3.5 mb-3 rounded-[22px] border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-[18px] pt-5 pb-3"
    >
      <h2 id="phone-sites" className="text-[18px] leading-tight font-semibold tracking-tight">
        Sites AI used instead of you
      </h2>
      <p className="mt-1 mb-1.5 text-[13px] text-[var(--cat-ink-3)]">
        In answers that didn’t name you
      </p>
      <PhoneRows rows={sites} label="all sites">
        {site => <Site site={site} />}
      </PhoneRows>
      <Footer limited={more > 0} />
    </section>
  )
}
