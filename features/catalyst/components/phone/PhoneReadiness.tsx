'use client'

import { useSearchParams } from 'next/navigation'
import { useState } from 'react'

import { readinessColor } from '@/features/catalyst/ai-readiness'
import { DataState } from '@/features/catalyst/components/DataState'
import { PhoneListSkeleton } from '@/features/catalyst/components/phone/PhoneListSkeleton'
import { PhonePillarPicker } from '@/features/catalyst/components/phone/PhonePillarPicker'
import { PhoneSubPage } from '@/features/catalyst/components/phone/PhoneSubPage'
import { PhoneTicks } from '@/features/catalyst/components/phone/PhoneTicks'
import { mainPillars, type MainPillar } from '@/features/catalyst/pillar-groups'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useGeoPillars } from '@/hooks/useGeoPillars'
import type { GeoPillar } from '@/lib/api/geo-pillars'

const TICKS = 48

function Check({ check }: { check: GeoPillar['checks'][number] }): JSX.Element {
  const { value } = check
  return (
    <li className="border-b border-[var(--cat-border)] py-4 last:border-0">
      <p className="mb-2.5 flex items-start justify-between gap-4 text-[16px] leading-snug font-medium">
        <span className="min-w-0 break-words">{check.label}</span>
        <span className="shrink-0 tabular-nums">
          {value === null ? (
            <span className="text-[14px] font-normal text-[var(--cat-ink-3)]">Not checked</span>
          ) : (
            `${Math.round(value)}%`
          )}
        </span>
      </p>
      <PhoneTicks value={value ?? 0} color={readinessColor(value ?? 0)} ticks={TICKS} />
    </li>
  )
}

/** The checks of one pillar; why there are none when it could not be measured. */
function Checks({ pillar }: { pillar: MainPillar }): JSX.Element {
  const checks = pillar.parts.flatMap(part => part.checks)
  return (
    <section aria-live="polite" className="px-[18px]">
      <h2 className="text-[19px] font-semibold tracking-tight">{pillar.label}</h2>
      {checks.length > 0 ? (
        <ul>
          {checks.map((check, i) => (
            <Check key={`${pillar.key}-${i}`} check={check} />
          ))}
        </ul>
      ) : (
        <p className="pt-2 text-[15px] text-[var(--cat-ink-3)]">
          {pillar.reason || 'No checks for this pillar in the latest analysis.'}
        </p>
      )}
    </section>
  )
}

/** The pillars, with the checks of the picked one (or the one a link asked for). */
function Pillars({ pillars }: { pillars: MainPillar[] }): JSX.Element | null {
  const linked = useSearchParams().get('pillar')
  const [picked, setPicked] = useState<string | null>(null)
  const current = pillars.find(p => p.key === (picked ?? linked)) ?? pillars[0]
  if (!current) return null
  return (
    <>
      <PhonePillarPicker pillars={pillars} current={current.key} onPick={setPicked} />
      <Checks pillar={current} />
    </>
  )
}

const MEASURING = {
  emptyTitle: 'Measuring your site',
  emptyHint: 'This takes a few minutes. Your scores appear here by themselves.',
}
const NONE = {
  emptyTitle: 'No scores yet',
  emptyHint: 'Your scores appear after your next analysis.',
}

/** The six GEO pillars: pick one on top and read only its checks. */
export function PhoneReadiness(): JSX.Element {
  const { slug } = useActiveProject()
  const { data, isLoading, isError } = useGeoPillars(slug)
  const total = data?.value ?? null
  return (
    <PhoneSubPage
      title="AI readiness"
      note={total === null ? undefined : `${Math.round(total)} out of 100`}
    >
      <DataState
        isLoading={isLoading || !slug}
        skeleton={
          <div className="px-[18px]">
            <PhoneListSkeleton />
          </div>
        }
        isError={isError}
        isEmpty={data?.status !== 'ready'}
        {...(data?.status === 'measuring' ? MEASURING : NONE)}
      >
        {data && <Pillars pillars={mainPillars(data.pillars)} />}
      </DataState>
    </PhoneSubPage>
  )
}
