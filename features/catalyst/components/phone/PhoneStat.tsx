import { Bone } from '@/features/catalyst/components/Bone'
import { kpiText } from '@/features/catalyst/components/phone/kpi-text'
import { PhoneMore } from '@/features/catalyst/components/phone/PhoneMore'
import { kpiSource } from '@/features/catalyst/kpi-source'
import { phoneStatNote } from '@/features/catalyst/phone-kpis'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { Kpi } from '@/hooks/useOverviewKpis'

/** One of the two smaller numbers, side by side under AI visibility. */
export function PhoneStat({ kpi }: { kpi: Kpi }): JSX.Element {
  const source = kpiSource(kpi.key)
  const href = useBrandPath()(source.path)
  const loading = kpi.state === 'loading'
  return (
    <section className="flex min-w-0 flex-col items-start rounded-[20px] border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-4 pt-4 pb-1">
      <h2 className="text-[16px] leading-tight font-semibold tracking-tight">{kpi.label}</h2>
      {loading ? (
        <Bone className="my-3 h-10 w-20" />
      ) : (
        <p
          className="my-3 text-[40px] leading-none font-bold tracking-[-0.045em] tabular-nums"
          style={{ color: kpi.value === null ? 'var(--cat-ink-3)' : kpi.color }}
        >
          {kpiText(kpi)}
        </p>
      )}
      <p className="mb-auto min-h-[36px] text-[13.5px] leading-snug text-[var(--cat-ink-3)]">
        {loading ? '' : phoneStatNote(kpi)}
      </p>
      <PhoneMore href={href} label={`${kpi.label}: ${source.label}`}>
        {source.cta}
      </PhoneMore>
    </section>
  )
}
