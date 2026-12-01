import { BRAND } from '@/features/catalyst/constants'

const RADIUS = 7
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/** A small ring that fills as the 24h analysis cooldown elapses (0 to 1). */
export function CountdownRing({ progress }: { progress: number }): JSX.Element {
  return (
    <svg width={16} height={16} viewBox="0 0 18 18" className="shrink-0 -rotate-90" aria-hidden>
      <circle cx="9" cy="9" r={RADIUS} fill="none" stroke="var(--cat-border)" strokeWidth="2" />
      <circle
        cx="9"
        cy="9"
        r={RADIUS}
        fill="none"
        stroke={BRAND}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
      />
    </svg>
  )
}
