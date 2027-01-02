'use client'

import { useSearchParams } from 'next/navigation'
import { useState } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import { PhoneListSkeleton } from '@/features/catalyst/components/phone/PhoneListSkeleton'
import { PhonePillarChecks } from '@/features/catalyst/components/phone/PhonePillarChecks'
import { PhonePillarPicker } from '@/features/catalyst/components/phone/PhonePillarPicker'
import { PhoneSubPage } from '@/features/catalyst/components/phone/PhoneSubPage'
import { scanNote, scoreNote } from '@/features/catalyst/geo-pillars'
import { mainPillars, type MainPillar } from '@/features/catalyst/pillar-groups'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useGeoPillars } from '@/hooks/useGeoPillars'
import type { GeoPillars } from '@/lib/api/geo-pillars'

/** The pillars, with the checks of the picked one (or the one a link asked for). */
function Pillars({ pillars }: { pillars: MainPillar[] }): JSX.Element | null {
  const linked = useSearchParams().get('pillar')
  const [picked, setPicked] = useState<string | null>(null)
  const current = pillars.find(p => p.key === (picked ?? linked)) ?? pillars[0]
  if (!current) return null
  return (
    <>
      <PhonePillarPicker pillars={pillars} current={current.key} onPick={setPicked} />
      <PhonePillarChecks pillar={current} />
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

/** The total, and how many pages it comes from. */
function totalNote(data: GeoPillars | undefined): string | undefined {
  if (!data || data.value === null) return undefined
  return `${Math.round(data.value)} out of 100. ${scanNote(data) || scoreNote(data)}`
}

/** The six GEO pillars: pick one on top and read only its checks. */
export function PhoneReadiness(): JSX.Element {
  const { slug } = useActiveProject()
  const { data, isLoading, isError } = useGeoPillars(slug)
  return (
    <PhoneSubPage title="GEO pillars" note={totalNote(data)}>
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
