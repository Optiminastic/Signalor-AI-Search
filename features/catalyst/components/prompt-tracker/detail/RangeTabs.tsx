'use client'

import { useState } from 'react'

import {
  ALL_DATES,
  DATE_PANEL,
  RangePanel,
  useClickAway,
  type DateFilter,
} from '@/features/catalyst/components/prompt-tracker/PromptDateFilter'

/** Rolling windows offered as tabs; "Custom" opens the calendar. */
export const RANGE_DAYS: readonly number[] = [7, 28, 90]
export const DEFAULT_RANGE: DateFilter = { mode: 'since', days: 28 }

const TAB = 'rounded-md px-3 py-1 text-[12.5px] transition-colors'
const TAB_ON = `${TAB} bg-[var(--cat-card)] font-medium text-[var(--cat-ink)] shadow-sm`
const TAB_OFF = `${TAB} text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]`

interface RangeTabsProps {
  filter: DateFilter
  onChange: (filter: DateFilter) => void
}

function isDays(filter: DateFilter, days: number): boolean {
  return filter.mode === 'since' && filter.days === days
}

interface TabProps {
  label: string
  active: boolean
  onClick: () => void
  expanded?: boolean
}

function Tab({ label, active, onClick, expanded }: TabProps): JSX.Element {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      aria-expanded={expanded}
      onClick={onClick}
      className={active ? TAB_ON : TAB_OFF}
    >
      {label}
    </button>
  )
}

/** 7 days / 28 days / 90 days / All / Custom, as one segmented control. */
export function RangeTabs({ filter, onChange }: RangeTabsProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const ref = useClickAway<HTMLDivElement>(open, () => setOpen(false))

  function pick(next: DateFilter): void {
    onChange(next)
    setOpen(false)
  }

  return (
    <div ref={ref} className="relative inline-flex">
      <div
        role="tablist"
        aria-label="Date range"
        className="inline-flex gap-0.5 rounded-lg bg-[var(--cat-hover)] p-1"
      >
        {RANGE_DAYS.map(days => (
          <Tab
            key={days}
            label={`${days} days`}
            active={isDays(filter, days)}
            onClick={() => pick({ mode: 'since', days })}
          />
        ))}
        <Tab label="All" active={filter.mode === 'all'} onClick={() => pick(ALL_DATES)} />
        <Tab
          label="Custom"
          active={filter.mode === 'range'}
          expanded={open}
          onClick={() => setOpen(o => !o)}
        />
      </div>
      {open && (
        <div className={`${DATE_PANEL} top-full right-auto left-0`}>
          <RangePanel filter={filter} onPick={pick} onBack={() => setOpen(false)} />
        </div>
      )}
    </div>
  )
}
