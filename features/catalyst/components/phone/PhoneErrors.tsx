'use client'

import { useAccess } from '@/features/catalyst/components/access/useAccess'
import { DataState } from '@/features/catalyst/components/DataState'
import { ErrorsSkeleton } from '@/features/catalyst/components/overview/skeletons/ErrorsSkeleton'
import { pagesWord } from '@/features/catalyst/components/phone/phone-error-tones'
import { PhoneCard } from '@/features/catalyst/components/phone/PhoneCard'
import { PhoneErrorCounts } from '@/features/catalyst/components/phone/PhoneErrorCounts'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { SiteErrorsState } from '@/hooks/useSiteErrors'
import type { FixList } from '@/lib/api/fixes'

interface PhoneErrorsProps {
  state: SiteErrorsState
  /** The same counts from the list of fixes, which accounts without a plan can read too. */
  problems: FixList['problems']
}

/** How many problems of each kind the check found on the site. */
export function PhoneErrors({ state, problems }: PhoneErrorsProps): JSX.Element {
  const brandPath = useBrandPath()
  const { errors, isLoading, isError } = state
  // Without a plan the server refuses the full report, but the fixes carry its counts.
  const locked = useAccess('site_audit') === 'locked'
  const counts = errors ? { ...errors, pages_checked: errors.pagesCrawled } : problems
  return (
    <PhoneCard
      title="Problems on your site"
      note={counts ? `${pagesWord(counts.pages_checked)} checked` : undefined}
      href={locked ? `${brandPath()}?show=on-page` : brandPath('actions')}
      linkLabel="View all site errors"
    >
      <DataState
        isLoading={isLoading && !counts}
        skeleton={<ErrorsSkeleton />}
        isError={isError && !locked && !counts}
        isEmpty={!counts}
        emptyTitle="Not checked yet"
        emptyHint="Errors appear after the next analysis reads your site."
      >
        {counts && <PhoneErrorCounts errors={counts} />}
      </DataState>
    </PhoneCard>
  )
}
