const UP = 'text-[#15803d] dark:text-[#4ade80]'
const DOWN = 'text-[#c13b2f] dark:text-[#f87171]'
const QUIET = 'text-[var(--cat-ink-3)]'

interface PointsChangeProps {
  value: number
  /** The value in the analysis before; null when there wasn't one. */
  previous: number | null
}

/** The change since the analysis before, in percentage points ("+1.8 pts"), green or red. */
export function PointsChange({ value, previous }: PointsChangeProps): JSX.Element {
  if (previous === null) return <span className={QUIET}>new</span>
  const diff = Math.round((value - previous) * 10) / 10
  if (diff === 0) return <span className={QUIET}>no change</span>
  return (
    <span className={diff > 0 ? UP : DOWN}>{`${diff > 0 ? '+' : '-'}${Math.abs(diff)} pts`}</span>
  )
}
