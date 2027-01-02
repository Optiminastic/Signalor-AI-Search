'use client'

import { PhoneCards } from '@/features/catalyst/components/phone/PhoneCards'
import { PhoneFrame } from '@/features/catalyst/components/phone/PhoneFrame'
import { overviewReady } from '@/features/catalyst/overview-loading'
import { DEFAULT_RANGE_DAYS } from '@/features/catalyst/overview-range'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useHeld } from '@/hooks/useHeld'
import { useOverviewData } from '@/hooks/useOverviewData'
import { useSiteErrors } from '@/hooks/useSiteErrors'

const DAY = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' })

/** The Overview on a phone: the same numbers as on desktop, only the main ones. */
export function PhoneDashboard(): JSX.Element {
  const { slug, orgSlug = '' } = useActiveProject()
  const live = useOverviewData(DEFAULT_RANGE_DAYS)
  // Sample data has no analysis of its own, so the pillars stay empty there.
  const latest = { data: live, errors: useSiteErrors(), slug: live.isDemo ? undefined : slug }
  const shown = useHeld(latest, { key: orgSlug, ready: overviewReady(latest) })
  const { lastAnalysed, isDemo } = shown.data
  const checked = lastAnalysed ? `Checked ${DAY.format(new Date(lastAnalysed))}` : undefined
  return (
    <PhoneFrame note={isDemo ? 'Sample data' : checked}>
      <PhoneCards {...shown} brandSlug={orgSlug} />
    </PhoneFrame>
  )
}
