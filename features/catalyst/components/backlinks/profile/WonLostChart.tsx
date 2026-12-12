'use client'

import { useState } from 'react'

import { BLUE, BRAND } from '@/features/catalyst/constants'
import type { BacklinkHistoryRow } from '@/lib/api/backlinkProfile'

import { MonthAxis } from './MonthAxis'
import { formatCount, monthYear } from './profile-format'
import { Segmented } from './Segmented'

type Unit = 'links' | 'domains'

const UNITS: { value: Unit; label: string }[] = [
  { value: 'links', label: 'Links' },
  { value: 'domains', label: 'Domains' },
]

const won = (h: BacklinkHistoryRow, unit: Unit): number =>
  unit === 'links' ? h.new_backlinks : h.new_domains
const lost = (h: BacklinkHistoryRow, unit: Unit): number =>
  unit === 'links' ? h.lost_backlinks : h.lost_domains

function Legend({ row, unit }: { row: BacklinkHistoryRow; unit: Unit }): JSX.Element {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 text-[12px]">
      <span className="text-[var(--cat-ink-3)]">{monthYear(row.month)}</span>
      <span className="flex gap-3 font-semibold text-[var(--cat-ink)] tabular-nums">
        <span className="flex items-center gap-1.5">
          <i className="size-2 rounded-[2px]" style={{ background: BLUE }} aria-hidden />+
          {formatCount(won(row, unit))} won
        </span>
        <span className="flex items-center gap-1.5">
          <i className="size-2 rounded-[2px]" style={{ background: BRAND }} aria-hidden />−
          {formatCount(lost(row, unit))} lost
        </span>
      </span>
    </div>
  )
}

interface BarProps {
  row: BacklinkHistoryRow
  unit: Unit
  maxWon: number
  maxLost: number
  dim: boolean
  onEnter: () => void
}

/** One month: won grows up from the shared baseline, lost grows down, on one scale. */
function Bar({ row, unit, maxWon, maxLost, dim, onEnter }: BarProps): JSX.Element {
  const up = (maxWon / (maxWon + maxLost)) * 100
  const title = `${monthYear(row.month)}: +${formatCount(won(row, unit))} won, −${formatCount(lost(row, unit))} lost`
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col" onMouseEnter={onEnter} title={title}>
      <div className="flex flex-col justify-end" style={{ height: `${up}%` }}>
        <div
          className="mx-auto w-full max-w-[28px] rounded-t-[4px]"
          style={{
            height: `${(won(row, unit) / maxWon) * 100}%`,
            background: BLUE,
            opacity: dim ? 0.45 : 1,
          }}
        />
      </div>
      <div className="h-px bg-[var(--cat-border)]" />
      <div style={{ height: `${100 - up}%` }}>
        <div
          className="mx-auto w-full max-w-[28px] rounded-b-[4px]"
          style={{
            height: `${(lost(row, unit) / maxLost) * 100}%`,
            background: BRAND,
            opacity: dim ? 0.45 : 1,
          }}
        />
      </div>
    </div>
  )
}

/**
 * Gained above the line, lost below it, per month. The legend reads the latest
 * month and follows the pointer, so every bar's exact numbers are one hover away.
 */
export function WonLostChart({ history }: { history: BacklinkHistoryRow[] }): JSX.Element {
  const [unit, setUnit] = useState<Unit>('domains')
  const [hover, setHover] = useState<number | null>(null)
  const focus = history[hover ?? history.length - 1]
  const maxWon = Math.max(1, ...history.map(h => won(h, unit)))
  const maxLost = Math.max(1, ...history.map(h => lost(h, unit)))

  return (
    <div className="flex min-w-0 flex-col">
      <div className="mb-1 flex items-center justify-between gap-2">
        <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">Won and lost</h3>
        <Segmented label="Count links or domains" options={UNITS} value={unit} onChange={setUnit} />
      </div>
      {focus && <Legend row={focus} unit={unit} />}
      <div
        className="flex h-[200px] gap-1"
        role="img"
        aria-label="Won and lost each month"
        onMouseLeave={() => setHover(null)}
      >
        {history.map((h, i) => (
          <Bar
            key={h.month}
            row={h}
            unit={unit}
            maxWon={maxWon}
            maxLost={maxLost}
            dim={hover !== null && hover !== i}
            onEnter={() => setHover(i)}
          />
        ))}
      </div>
      <MonthAxis history={history} gap="gap-1" />
    </div>
  )
}
