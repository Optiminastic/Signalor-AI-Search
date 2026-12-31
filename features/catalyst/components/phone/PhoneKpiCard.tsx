import Link from 'next/link'

import { Bone } from '@/features/catalyst/components/Bone'
import { formatKpi } from '@/features/catalyst/components/overview/KpiTile'
import { PhoneTicks } from '@/features/catalyst/components/phone/PhoneTicks'
import { phoneKpiNote } from '@/features/catalyst/phone-kpis'
import type { Kpi } from '@/hooks/useOverviewKpis'
import { ChevronRight } from '@/lib/icons'

const TICKS = 36

interface PhoneKpiCardProps {
  kpi: Kpi
  /** The page the number is counted from. */
  source: { href: string; label: string; cta: string }
}

/** One key number: large, with its bar, the counts behind it and the link to them. */
export function PhoneKpiCard({ kpi, source }: PhoneKpiCardProps): JSX.Element {
  const loading = kpi.state === 'loading'
  return (
    <article className="flex h-full flex-col rounded-[22px] border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5">
      <h2 className="text-[16px] font-semibold">{kpi.label}</h2>
      {loading ? (
        <Bone className="my-[18px] h-16 w-36" />
      ) : (
        <p
          className="my-[18px] text-[64px] leading-none font-bold tracking-[-0.055em] tabular-nums"
          style={{ color: kpi.value === null ? 'var(--cat-ink-3)' : kpi.color }}
        >
          {kpi.value === null ? '-' : `${formatKpi(kpi.value, kpi.unit)}${kpi.unit}`}
        </p>
      )}
      <PhoneTicks value={kpi.value ?? 0} color={kpi.color} ticks={TICKS} tall />
      <p className="mt-3 mb-3 min-h-[1.4em] text-[14.5px] leading-snug text-[var(--cat-ink-3)]">
        {loading ? '' : phoneKpiNote(kpi)}
      </p>
      <Link
        href={source.href}
        aria-label={`${kpi.label}: ${source.label}`}
        className="text-primary-ink mt-auto -mb-2.5 inline-flex h-11 items-center gap-0.5 self-start text-[15.5px] font-semibold"
      >
        {source.cta}
        <ChevronRight size={16} strokeWidth={2.4} aria-hidden />
      </Link>
    </article>
  )
}
