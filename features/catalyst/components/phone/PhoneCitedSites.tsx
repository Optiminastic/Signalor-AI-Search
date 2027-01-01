'use client'

import { CenterDialog } from '@/features/catalyst/components/CenterDialog'
import { EngineMap } from '@/features/catalyst/components/cited-sites/EngineMap'
import { PhoneSitesBox } from '@/features/catalyst/components/phone/PhoneSitesBox'
import { useCitedSites } from '@/hooks/useCitedSites'
import { useCitedSitesSeen } from '@/hooks/useCitedSitesSeen'
import type { CitedSitesSummary } from '@/lib/api/cited-sites'

const TITLE = 'Top AI-cited third-party domains'

function Boxes({ summary }: { summary: CitedSitesSummary }): JSX.Element {
  const { available, on_request: onRequest } = summary
  const both = available.count > 0 && onRequest.count > 0
  return (
    <div className={`mt-2.5 grid gap-2.5 ${both ? 'grid-cols-2' : ''}`}>
      {available.count > 0 && (
        <PhoneSitesBox title="Available now" hint="Ready to order" group={available} highlight />
      )}
      {onRequest.count > 0 && (
        <PhoneSitesBox title="On request" hint="Ask us to get it" group={onRequest} />
      )}
    </div>
  )
}

interface ActionsProps {
  total: number
  onSeeAll: () => void
  onLater: () => void
}

/** The two buttons, side by side so the popup fits a small phone. */
function Actions({ total, onSeeAll, onLater }: ActionsProps): JSX.Element {
  return (
    <div className="flex gap-2 px-4 pt-3 pb-4">
      <button
        type="button"
        onClick={onLater}
        className="h-12 px-5 text-[15px] font-semibold text-[var(--cat-ink-2)]"
      >
        Later
      </button>
      <button
        type="button"
        onClick={onSeeAll}
        className="h-12 flex-1 rounded-2xl bg-[#c13b2f] text-[16px] font-semibold text-white active:bg-[#a83328]"
      >
        {total > 1 ? `See all ${total} domains` : 'See the domain'}
      </button>
    </div>
  )
}

const HEADER = (
  <>
    <h2 className="text-[20px] leading-[1.2] font-bold tracking-tight">{TITLE}</h2>
    <p className="mt-1.5 text-[14px] leading-snug text-[var(--cat-ink-2)]">
      AI used these websites in answers that didn’t name you.
    </p>
  </>
)

interface PhoneCitedSitesProps {
  slug: string | undefined
  brandSlug: string
  /** Opens the list of sites. */
  onSeeAll: () => void
}

/** The desktop's first-visit popup on a phone: once for a brand, after its first analysis. */
export function PhoneCitedSites(props: PhoneCitedSitesProps): JSX.Element | null {
  const { slug, brandSlug, onSeeAll } = props
  const { seen, markSeen } = useCitedSitesSeen(brandSlug)
  const summary = useCitedSites(seen ? undefined : slug)
  if (seen || !summary?.first_analysis || summary.total === 0) return null
  const seeAll = (): void => {
    markSeen()
    onSeeAll()
  }
  const footer = <Actions total={summary.total} onSeeAll={seeAll} onLater={markSeen} />
  return (
    <CenterDialog label={TITLE} onClose={markSeen} header={HEADER} footer={footer}>
      <div className="px-4">
        <EngineMap sites={summary.top} showYou={!summary.own_site_cited} compact />
        <Boxes summary={summary} />
      </div>
    </CenterDialog>
  )
}
