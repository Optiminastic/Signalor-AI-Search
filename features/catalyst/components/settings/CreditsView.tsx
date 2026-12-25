'use client'

import { SectionUnavailable } from '@/components/profile/section-state'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCredits } from '@/hooks/useCredits'

import { CreditBalance } from './CreditBalance'
import { CreditHistory } from './CreditHistory'
import { SettingsHead } from './SettingsHead'

/** Settings → Credits: the account's backlink credit wallet. */
export function CreditsView(): JSX.Element {
  const { data, isLoading, isError } = useCredits()
  const { orgSlug } = useActiveProject()
  const marketplace = orgSlug ? `/dashboard/${orgSlug}/backlinks?tab=marketplace` : null
  return (
    <>
      <SettingsHead
        title="Credits"
        description="Credits pay for backlink placements. Your plan adds them; orders use them."
      />
      {isLoading && <p className="text-[13px] text-[var(--cat-ink-3)]">Loading credits…</p>}
      {isError && <SectionUnavailable what="your credits" />}
      {data && (
        <div className="space-y-5">
          <CreditBalance credits={data} marketplaceHref={marketplace} />
          <CreditHistory history={data.history} />
        </div>
      )}
    </>
  )
}
