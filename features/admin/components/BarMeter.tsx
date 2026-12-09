import type { ReactNode } from 'react'

/** The sanctioned Signalor progress meter: a row of thin bars filled up to the
 *  value. Brand red until the limit; over the limit the filled bars turn danger.
 *  ``bars`` sets the width (5px per bar): 32 for cards, 16 for table cells. */
export function BarMeter({
  pct,
  label,
  bars = 32,
}: {
  pct: number | null
  label: string
  bars?: number
}): ReactNode {
  const BARS = bars
  const value = pct === null ? 0 : Math.max(0, pct)
  const filled = Math.round((Math.min(value, 100) / 100) * BARS)
  const over = value >= 100
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(Math.min(value, 100))}
      className="flex h-4 items-end gap-[2px]"
    >
      {Array.from({ length: BARS }, (_, i) => (
        <span
          key={i}
          className={`h-full w-[3px] rounded-[1px] ${i < filled ? (over ? 'bg-danger' : 'bg-primary') : 'bg-track'}`}
        />
      ))}
    </div>
  )
}
