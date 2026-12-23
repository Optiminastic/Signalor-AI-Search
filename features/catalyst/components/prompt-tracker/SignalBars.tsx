/** Bar heights in pixels, shortest to tallest, like a signal-strength icon. */
const HEIGHTS = [4, 6, 8, 10, 12] as const

interface SignalBarsProps {
  /** How many bars are lit, 0 to 5. */
  level: number
}

/** Five rising bars; the lit ones show how much of something there is at a glance. */
export function SignalBars({ level }: SignalBarsProps): JSX.Element {
  return (
    <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
      {HEIGHTS.map((height, index) => (
        <span
          key={height}
          className={`w-[3px] rounded-[1px] ${index < level ? 'bg-primary' : 'bg-[var(--cat-track)]'}`}
          style={{ height }}
        />
      ))}
    </span>
  )
}

/**
 * Lit bars for a value against the largest in the list. Anything measured lights
 * at least one bar, so a small real volume never reads the same as none.
 */
export function signalLevel(value: number, max: number): number {
  if (value <= 0 || max <= 0) return 0
  return Math.max(1, Math.min(HEIGHTS.length, Math.ceil((value / max) * HEIGHTS.length)))
}
