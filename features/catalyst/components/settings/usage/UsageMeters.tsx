'use client'

import { Draw } from '@/features/catalyst/components/Draw'
import { SkeletonStats } from '@/features/catalyst/components/skeletons/SkeletonStats'
import { useAccountBrands, useUsage } from '@/hooks/useAccountSettings'

import { SettingsState } from '../shared/SettingsState'
import { Ticks } from '../shared/Ticks'

import { usageMeters, type Meter } from './usage-meters'

function MeterCard({ meter }: { meter: Meter }): JSX.Element {
  return (
    <section className="cat-card-edge min-w-0 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-4 py-3.5">
      <h3 className="text-[12px] text-[var(--cat-ink-3)]">{meter.label}</h3>
      <p className="mt-1 mb-2.5 flex items-baseline gap-1.5">
        <span className="text-[24px] leading-tight font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
          {meter.value}
        </span>
        {meter.of && <span className="text-[12px] text-[var(--cat-ink-3)]">{meter.of}</span>}
      </p>
      {meter.percent !== null && <Ticks percent={meter.percent} />}
      <p className="mt-2 text-[12px] text-[var(--cat-ink-3)]">{meter.note}</p>
    </section>
  )
}

/** What the plan allows and how much of it is used. */
export function UsageMeters(): JSX.Element {
  const usage = useUsage()
  const brands = useAccountBrands()
  const ready = Boolean(usage.data) && !brands.isLoading
  return (
    <SettingsState
      what="usage"
      skeleton={
        <SkeletonStats
          count={5}
          className="grid-cols-1 gap-3.5 @sm:grid-cols-2 @3xl:grid-cols-3 @4xl:grid-cols-5"
        />
      }
      isError={usage.isError}
      ready={ready}
    >
      <Draw
        name="usage"
        className="grid grid-cols-1 gap-3.5 @sm:grid-cols-2 @3xl:grid-cols-3 @4xl:grid-cols-5"
      >
        {usage.data &&
          usageMeters(usage.data, brands.data ?? []).map(m => (
            <MeterCard key={m.label} meter={m} />
          ))}
      </Draw>
    </SettingsState>
  )
}
