'use client'

import { CenterDialog } from '@/features/catalyst/components/CenterDialog'
import { EngineMap } from '@/features/catalyst/components/cited-sites/EngineMap'
import { SiteGroup } from '@/features/catalyst/components/cited-sites/SiteGroup'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type { CitedSitesSummary } from '@/lib/api/cited-sites'

const TITLE = 'Top AI-cited third-party domains'

interface CitedSitesDialogProps {
  summary: CitedSitesSummary
  onSeeAll: () => void
  onClose: () => void
}

function Groups({ summary }: { summary: CitedSitesSummary }): JSX.Element {
  const { available, on_request: onRequest } = summary
  const both = available.count > 0 && onRequest.count > 0
  return (
    <div className={`mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 ${both ? 'sm:grid-cols-2' : ''}`}>
      {available.count > 0 && (
        <SiteGroup
          title="Available now"
          hint="See the price and order"
          group={available}
          highlight
        />
      )}
      {onRequest.count > 0 && (
        <SiteGroup title="On request" hint="Ask us to get it" group={onRequest} />
      )}
    </div>
  )
}

/** The first-visit popup: where AI got its answers, and which of those sites we can get. */
export function CitedSitesDialog(props: CitedSitesDialogProps): JSX.Element {
  const { summary, onSeeAll, onClose } = props
  return (
    <CenterDialog
      medium
      label={TITLE}
      onClose={onClose}
      header={
        <>
          <h2 className="text-[19px] leading-6 font-semibold text-[var(--cat-ink)]">{TITLE}</h2>
          <p className="mt-1 text-[13px] text-[var(--cat-ink-2)]">
            AI used these websites to answer your prompts, in answers that didn’t name you.
          </p>
        </>
      }
    >
      <div className="px-5 pb-5">
        <EngineMap sites={summary.top} showYou={!summary.own_site_cited} />
        <Groups summary={summary} />
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-[34px] rounded-lg px-3.5 text-[13px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
          >
            Later
          </button>
          <PrimaryButton onClick={onSeeAll}>
            {summary.total > 1 ? `See all ${summary.total} domains` : 'See the domain'}
          </PrimaryButton>
        </div>
      </div>
    </CenterDialog>
  )
}
