'use client'

import { PhoneErrors } from '@/features/catalyst/components/phone/PhoneErrors'
import { PhoneFixGroups } from '@/features/catalyst/components/phone/PhoneFixGroups'
import { PhoneFixSheet } from '@/features/catalyst/components/phone/PhoneFixSheet'
import { fixTotal } from '@/features/catalyst/phone-fixes'
import type { SiteErrorsState } from '@/hooks/useSiteErrors'
import type { FixList } from '@/lib/api/fixes'

interface PhoneFixProps {
  slug: string | undefined
  errors: SiteErrorsState
  fixes: FixList | undefined
}

/** The Fix tab: how many problems, the three lists that fix them, and the Excel file. */
export function PhoneFix({ slug, errors, fixes }: PhoneFixProps): JSX.Element {
  return (
    <>
      <PhoneErrors state={errors} problems={fixes?.problems ?? null} />
      <PhoneFixGroups fixes={fixes} />
      {fixes && fixTotal(fixes) > 0 && <PhoneFixSheet slug={slug} />}
    </>
  )
}
