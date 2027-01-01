import { PhonePillars } from '@/features/catalyst/components/phone/PhonePillars'
import { PhoneStat } from '@/features/catalyst/components/phone/PhoneStat'
import { PhoneVisibility } from '@/features/catalyst/components/phone/PhoneVisibility'
import { DEFAULT_RANGE_DAYS } from '@/features/catalyst/overview-range'
import { phoneKpis } from '@/features/catalyst/phone-kpis'
import { useOverviewKpis, type Kpi } from '@/hooks/useOverviewKpis'

interface PhoneScoreProps {
  kpis: Kpi[]
  slug: string | undefined
  pending?: boolean
}

/** The Score tab: AI visibility, the two other numbers, then what AI thinks of the site. */
export function PhoneScore({ kpis, slug, pending }: PhoneScoreProps): JSX.Element {
  const { leaderboard } = useOverviewKpis(DEFAULT_RANGE_DAYS)
  const [visibility, ...others] = phoneKpis(kpis)
  return (
    <>
      {visibility && <PhoneVisibility kpi={visibility} leaders={leaderboard} />}
      <div className="mx-3.5 mb-3 grid grid-cols-2 gap-3">
        {others.map(kpi => (
          <PhoneStat key={kpi.key} kpi={kpi} />
        ))}
      </div>
      <PhonePillars slug={slug} pending={pending} />
    </>
  )
}
