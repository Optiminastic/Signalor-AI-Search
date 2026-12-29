'use client'

import type { ReactNode } from 'react'

import { Check } from '@/lib/icons'

export interface SeriesTick {
  key: string
  name: string
  color: string
  /** The latest number, ready to read ("13", "33%"). */
  value: string
  on: boolean
  /** What sits after the number: an info button, the change, a badge. */
  extra?: ReactNode
}

interface SeriesTicksProps {
  label: string
  ticks: SeriesTick[]
  onToggle: (key: string) => void
}

/** A tick box per line with its latest number. It names the colours and shows or hides a line. */
export function SeriesTicks({ label, ticks, onToggle }: SeriesTicksProps): JSX.Element {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {ticks.map(({ key, name, color, value, on, extra }) => (
        <span key={key} className="inline-flex items-center gap-1.5 text-[12.5px]">
          <button
            type="button"
            role="checkbox"
            aria-checked={on}
            onClick={() => onToggle(key)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded text-[var(--cat-ink)] hover:opacity-80"
          >
            <span
              aria-hidden
              className="flex size-4 items-center justify-center rounded-[4px] border"
              style={{
                backgroundColor: on ? color : 'transparent',
                borderColor: on ? color : 'var(--cat-ink-3)',
              }}
            >
              {on && <Check size={12} strokeWidth={3} className="text-white" />}
            </span>
            {name}
            <b className="font-semibold tabular-nums">{value}</b>
          </button>
          {extra}
        </span>
      ))}
    </div>
  )
}
