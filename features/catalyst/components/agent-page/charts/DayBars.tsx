'use client'

import { useState } from 'react'

import { shortDay } from '@/features/catalyst/components/agent-page/charts/chart-format'
import {
  axisTicks,
  niceMax,
  type DayCount,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import { ChartAxis } from '@/features/catalyst/components/agent-page/charts/ChartAxis'
import { ChartTip } from '@/features/catalyst/components/agent-page/charts/ChartTip'

interface DayBarsProps {
  days: DayCount[]
  color: string
}

const GRID_LINES = 4
const PERCENT = 100
/** A day with nothing still shows a stub, so the row of days stays readable. */
const STUB = 2
/** Bars rest lighter, and the one under the pointer takes its full colour. */
const REST = 78

interface BarProps {
  day: DayCount
  max: number
  color: string
  active: boolean
  onHover: (on: boolean) => void
}

function Bar({ day, max, color, active, onHover }: BarProps): JSX.Element {
  const height = day.count > 0 ? Math.max((day.count / max) * PERCENT, STUB) : STUB
  const fill = active ? color : `color-mix(in srgb, ${color} ${String(REST)}%, var(--cat-card))`
  return (
    <div
      className="flex h-full min-w-0 flex-1 items-end"
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      <div
        className="w-full rounded-t-[3px] transition-[background-color] duration-150 motion-reduce:transition-none"
        style={{
          height: `${String(height)}%`,
          background: day.count > 0 ? fill : 'var(--cat-hover)',
        }}
      />
    </div>
  )
}

/** The first, middle and last day, named under the plot. */
function DayLabels({ days }: { days: DayCount[] }): JSX.Element {
  const named = [0, Math.floor((days.length - 1) / 2), days.length - 1]
  return (
    <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[var(--cat-ink-3)]">
      {[...new Set(named)].map(index => (
        <span key={index}>{days[index] ? shortDay(days[index].day) : ''}</span>
      ))}
    </div>
  )
}

/**
 * One slim bar per day on a dashed grid with a numbered axis. The bar under the
 * pointer takes its full colour and shows its day and count.
 */
export function DayBars({ days, color }: DayBarsProps): JSX.Element {
  const [active, setActive] = useState<number | null>(null)
  const max = niceMax(Math.max(1, ...days.map(day => day.count)))
  const hovered = active === null ? undefined : days[active]
  const summary = `Count on each of the last ${String(days.length)} days`
  return (
    <div className="pl-7">
      <div className="relative h-[132px]" role="img" aria-label={summary}>
        <ChartAxis ticks={axisTicks(max, GRID_LINES)} />
        <div className="absolute inset-0 flex items-end gap-[3px] sm:gap-1.5">
          {days.map((day, index) => (
            <Bar
              key={day.day}
              {...{ day, max, color }}
              active={index === active}
              onHover={on => setActive(on ? index : null)}
            />
          ))}
        </div>
        {hovered && active !== null && (
          <ChartTip
            title={shortDay(hovered.day)}
            value={String(hovered.count)}
            color={color}
            left={((active + 0.5) / days.length) * PERCENT}
          />
        )}
      </div>
      <DayLabels days={days} />
    </div>
  )
}
