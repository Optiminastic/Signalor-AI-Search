'use client'

import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { PlanSwitch } from '@/features/catalyst/components/plan/PlanSwitch'
import {
  SOW_PILLAR_LABEL,
  SOW_TIERS,
  SOW_WEEKS,
  type SowPillar,
} from '@/features/catalyst/plan/master-sow'
import type { MasterSow } from '@/hooks/useMasterSow'

const ALL_WEEKS = 0
const WEEK_OPTIONS = [
  { value: ALL_WEEKS, label: 'All weeks' },
  ...SOW_WEEKS.map(w => ({ value: w, label: `Week ${w}` })),
]

interface PillarOption {
  value: SowPillar | 'all'
  label: string
  count: number
}

function pillarOptions(counts: MasterSow['counts'], includeLocal: boolean): PillarOption[] {
  const pillars = (Object.keys(SOW_PILLAR_LABEL) as SowPillar[]).filter(
    p => includeLocal || p !== 'local',
  )
  return [
    { value: 'all', label: 'All', count: counts.all },
    ...pillars.map(p => ({ value: p, label: SOW_PILLAR_LABEL[p], count: counts[p] })),
  ]
}

/** Tier, the Local SEO pack, sprint week and pillar for the Master SOW sheet. */
export function MasterSowControls({ sow }: { sow: MasterSow }): JSX.Element {
  const { filter, setFilter } = sow
  const toggleLocal = (on: boolean): void =>
    setFilter({ includeLocal: on, ...(!on && filter.pillar === 'local' ? { pillar: 'all' } : {}) })
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Site size tier"
          options={SOW_TIERS}
          value={sow.tier}
          onChange={sow.setTier}
        />
        <PlanSwitch
          label={`Include Local SEO Pack (${sow.all.filter(a => a.local).length})`}
          on={filter.includeLocal}
          onChange={toggleLocal}
        />
        <Segmented
          label="Sprint week"
          options={WEEK_OPTIONS}
          value={filter.week ?? ALL_WEEKS}
          onChange={w => setFilter({ week: w === ALL_WEEKS ? null : w })}
        />
      </div>
      <div className="overflow-x-auto">
        <Segmented
          label="Pillar"
          options={pillarOptions(sow.counts, filter.includeLocal)}
          value={filter.pillar}
          onChange={p => setFilter({ pillar: p })}
        />
      </div>
    </div>
  )
}
