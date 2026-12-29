'use client'

import { useState } from 'react'

import { percent, RIVAL_COLOR, YOU_COLOR } from '@/features/catalyst/competitor-analysis'
import { LayeredChart } from '@/features/catalyst/components/layered-chart/LayeredChart'
import { SeriesTicks } from '@/features/catalyst/components/layered-chart/SeriesTicks'
import { useShownKeys } from '@/hooks/useShownKeys'
import type { CompetitorCompare } from '@/lib/api/competitor-analysis'

const SIDES = ['you', 'rival'] as const

/** Both brands' AI visibility as it stood after each day with new answers. */
export function VisibilityChart({ data }: { data: CompetitorCompare }): JSX.Element {
  const [shown, onToggle] = useShownKeys([...SIDES])
  const [index, onHover] = useState<number | null>(null)
  const lines = SIDES.map(side => ({
    key: side,
    name: side === 'you' ? 'You' : data.rival.name,
    color: side === 'you' ? YOU_COLOR : RIVAL_COLOR,
    isBrand: side === 'you',
    value: percent(data[side].visibility),
    on: shown.has(side),
    values: data.trend.map(p => Math.round((p[side].visibility ?? 0) * 10) / 10),
  }))
  return (
    <>
      <div className="mb-3">
        <SeriesTicks label="Brands on the chart" ticks={lines} onToggle={onToggle} />
      </div>
      <LayeredChart
        title="AI visibility"
        unit="%"
        times={data.trend.map(p => new Date(`${p.date}T00:00`).getTime())}
        series={lines.filter(l => l.on)}
        hover={{ index, onHover }}
      />
    </>
  )
}
