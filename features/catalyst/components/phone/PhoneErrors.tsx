'use client'

import { useAccess } from '@/features/catalyst/components/access/useAccess'
import { DataState } from '@/features/catalyst/components/DataState'
import { ErrorsSkeleton } from '@/features/catalyst/components/overview/skeletons/ErrorsSkeleton'
import { ERROR_TONES } from '@/features/catalyst/components/phone/phone-error-tones'
import { PhoneCard } from '@/features/catalyst/components/phone/PhoneCard'
import { PhoneErrorCounts } from '@/features/catalyst/components/phone/PhoneErrorCounts'
import { PhoneUnlock } from '@/features/catalyst/components/phone/PhoneUnlock'
import type { SiteErrors } from '@/features/catalyst/overview-errors'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { SiteErrorsState } from '@/hooks/useSiteErrors'

/** The worst few; the page behind the link has the rest. */
const SHOWN = 3

function Worst({ errors }: { errors: SiteErrors }): JSX.Element {
  if (errors.top.length === 0)
    return <p className="pt-4 text-[15px]">No errors in the latest check.</p>
  return (
    <ul className="pt-2">
      {errors.top.slice(0, SHOWN).map(e => (
        <li
          key={`${e.severity}-${e.text}`}
          className="flex items-start gap-3 border-b border-[var(--cat-border)] py-3 text-[15px] leading-snug last:border-0 last:pb-0"
        >
          <span
            aria-hidden
            className={`mt-1.5 size-2 shrink-0 rounded-full ${ERROR_TONES[e.severity].dot}`}
          />
          <span className="min-w-0 break-words">
            <span className="sr-only">{ERROR_TONES[e.severity].one}: </span>
            {e.text}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Site errors: how many of each kind, and the worst few. */
export function PhoneErrors({ state }: { state: SiteErrorsState }): JSX.Element {
  const brandPath = useBrandPath()
  const { errors, isLoading, isError } = state
  // Without a plan the server refuses these, which must not read as "not checked".
  const locked = useAccess('site_audit') === 'locked' && !errors
  return (
    <PhoneCard
      title="Site errors"
      note={errors ? `${errors.pagesCrawled} pages checked` : undefined}
      href={brandPath('actions')}
      linkLabel="View all site errors"
    >
      {locked ? (
        <div className="flex flex-col items-center gap-3.5 py-3 text-center">
          <p className="text-[15px] text-[var(--cat-ink-2)]">
            See what is broken on your site with a plan.
          </p>
          <PhoneUnlock label="Site errors" />
        </div>
      ) : (
        <DataState
          isLoading={isLoading}
          skeleton={<ErrorsSkeleton />}
          isError={isError}
          isEmpty={!errors}
          emptyTitle="Not checked yet"
          emptyHint="Errors appear after the next analysis reads your site."
        >
          {errors && (
            <>
              <PhoneErrorCounts errors={errors} />
              <Worst errors={errors} />
            </>
          )}
        </DataState>
      )}
    </PhoneCard>
  )
}
