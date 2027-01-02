import { Bone } from '@/features/catalyst/components/Bone'
import { kpiText } from '@/features/catalyst/components/phone/kpi-text'
import { PhoneGauge } from '@/features/catalyst/components/phone/PhoneGauge'
import { PhoneMore } from '@/features/catalyst/components/phone/PhoneMore'
import { PhoneTag } from '@/features/catalyst/components/phone/PhoneTag'
import { kpiSource } from '@/features/catalyst/kpi-source'
import { phoneKpiNote } from '@/features/catalyst/phone-kpis'
import { standing } from '@/features/catalyst/phone-score'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { Kpi } from '@/hooks/useOverviewKpis'
import type { VisibilityLeader } from '@/lib/api/kpis'

interface PhoneVisibilityProps {
  kpi: Kpi
  /** Everyone's visibility, to say where the brand stands. */
  leaders: VisibilityLeader[]
}

/** AI visibility: the number this dashboard is about, and how it compares. */
export function PhoneVisibility({ kpi, leaders }: PhoneVisibilityProps): JSX.Element {
  const source = kpiSource(kpi.key)
  const href = useBrandPath()(source.path)
  const loading = kpi.state === 'loading'
  const place = loading ? null : standing(leaders)
  return (
    <section className="mx-3.5 mb-3 rounded-[22px] border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-[18px] pt-5 pb-2 text-center">
      <div className="mb-3 flex items-start justify-between gap-3 text-left">
        <div>
          <h2 className="text-[18px] leading-tight font-semibold tracking-tight">{kpi.label}</h2>
          <p className="mt-1 text-[14px] text-[var(--cat-ink-3)]">How often AI names you</p>
        </div>
        {place && <PhoneTag tone={place.leads ? 'good' : 'okay'}>{place.text}</PhoneTag>}
      </div>
      {loading ? (
        <Bone className="mx-auto h-[150px] w-[272px] max-w-full rounded-t-full" />
      ) : (
        <PhoneGauge value={kpi.value} text={kpiText(kpi)} color={kpi.color} />
      )}
      <p className="mt-2 min-h-[21px] text-[15px] text-[var(--cat-ink-2)]">
        {loading ? '' : phoneKpiNote(kpi)}
      </p>
      <PhoneMore href={href} label={`${kpi.label}: ${source.label}`}>
        {source.cta}
      </PhoneMore>
    </section>
  )
}
