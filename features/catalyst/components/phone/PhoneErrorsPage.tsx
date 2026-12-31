'use client'

import { LockedCard } from '@/features/catalyst/components/access/LockedCard'
import { useAccess } from '@/features/catalyst/components/access/useAccess'
import { DataState } from '@/features/catalyst/components/DataState'
import { ERROR_TONES } from '@/features/catalyst/components/phone/phone-error-tones'
import { PhoneErrorCounts } from '@/features/catalyst/components/phone/PhoneErrorCounts'
import { PhoneListSkeleton } from '@/features/catalyst/components/phone/PhoneListSkeleton'
import { PhonePanel } from '@/features/catalyst/components/phone/PhonePanel'
import { PhoneRows } from '@/features/catalyst/components/phone/PhoneRows'
import { PhoneSubPage } from '@/features/catalyst/components/phone/PhoneSubPage'
import type { SiteError } from '@/features/catalyst/overview-errors'
import { useSiteErrors, type SiteErrorsState } from '@/hooks/useSiteErrors'

function pagesWord(pages: number): string {
  return `${pages} ${pages === 1 ? 'page' : 'pages'}`
}

function Row({ error }: { error: SiteError }): JSX.Element {
  const tone = ERROR_TONES[error.severity]
  return (
    <div className="flex items-start gap-3 text-[16px] leading-snug">
      <span aria-hidden className={`mt-[7px] size-2 shrink-0 rounded-full ${tone.dot}`} />
      <p className="min-w-0 flex-1 break-words">
        <span className="sr-only">{tone.one}: </span>
        {error.text}
      </p>
      {error.pages ? (
        <p className="shrink-0 pt-px text-[14px] text-[var(--cat-ink-3)] tabular-nums">
          {pagesWord(error.pages)}
        </p>
      ) : null}
    </div>
  )
}

/** Every error, or why there is nothing to list. */
function List({ state }: { state: SiteErrorsState }): JSX.Element {
  const { errors, isLoading, isError } = state
  const all = errors?.all ?? errors?.top ?? []
  return (
    <PhonePanel>
      <DataState
        isLoading={isLoading}
        skeleton={<PhoneListSkeleton />}
        isError={isError}
        isEmpty={all.length === 0}
        emptyTitle={errors ? 'No errors found' : 'Not checked yet'}
        emptyHint={
          errors
            ? 'The latest check found nothing to fix.'
            : 'Errors appear after the next analysis reads your site.'
        }
      >
        <PhoneRows rows={all} label="Site errors">
          {error => <Row error={error} />}
        </PhoneRows>
      </DataState>
    </PhonePanel>
  )
}

/** Everything wrong on the site, worst first, with how many pages each error is on. */
export function PhoneErrorsPage(): JSX.Element {
  const state = useSiteErrors()
  const { errors } = state
  const locked = useAccess('site_audit') === 'locked' && !errors
  if (locked) {
    return (
      <PhoneSubPage title="Site errors">
        <div className="mx-3.5 [&_button]:h-11">
          <LockedCard label="Site errors" />
        </div>
      </PhoneSubPage>
    )
  }
  return (
    <PhoneSubPage
      title="Site errors"
      note={errors ? `${pagesWord(errors.pagesCrawled)} checked` : undefined}
    >
      {errors && (
        <div className="mx-3.5 mb-3">
          <PhoneErrorCounts errors={errors} onPage />
        </div>
      )}
      <List state={state} />
    </PhoneSubPage>
  )
}
