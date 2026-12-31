import type { OverviewContent } from '@/features/catalyst/components/overview/OverviewCards'
import { PhoneErrors } from '@/features/catalyst/components/phone/PhoneErrors'
import { PhoneKpis } from '@/features/catalyst/components/phone/PhoneKpis'
import { PhoneLeaderboard } from '@/features/catalyst/components/phone/PhoneLeaderboard'
import { PhonePillars } from '@/features/catalyst/components/phone/PhonePillars'

interface PhoneCardsProps extends OverviewContent {
  /** Nothing is known yet (first load): every card shows its skeleton. */
  pending?: boolean
}

/** Three key numbers, then the pillars, the competitors and the site errors. */
export function PhoneCards({ data, errors, slug, pending }: PhoneCardsProps): JSX.Element {
  // The Site Audit can replace the ranking, so wait for it rather than show one and swap it.
  const trend = data.layoutReady ? data.trend : { ...data.trend, isLoading: true }
  return (
    <>
      <PhoneKpis kpis={data.kpis} />
      <PhonePillars slug={slug} pending={pending} />
      <PhoneLeaderboard trend={trend} />
      <PhoneErrors state={errors} />
    </>
  )
}
