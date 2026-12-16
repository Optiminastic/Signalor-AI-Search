import { SIGNALOR_RING_PATHS } from '@/components/SignalorMark'

/** One signal cycle; it matches `.cat-logo-signal` in globals.css. */
const CYCLE_S = 3.2
const RING_COUNT = SIGNALOR_RING_PATHS.length
/** Lines set off evenly through the cycle, innermost first, so a new one leaves as the last fades. */
const RING_STAGGER_S = CYCLE_S / RING_COUNT

interface AgentLogoPulseProps {
  live: boolean
  /** Rendered size in px. */
  size: number
}

/**
 * The Signalor mark as the agent's "working" signal. Nothing is added to the logo:
 * while live, a brightness wave runs through its own curved lines, innermost first,
 * like a signal going out; each line dims slowly back. Idle, the mark sits still in grey.
 */
export function AgentLogoPulse({ live, size }: AgentLogoPulseProps): JSX.Element {
  return (
    <svg
      viewBox="150 150 780 780"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden
      className={`shrink-0 overflow-visible ${live ? 'text-[#e04a3d]' : 'text-[var(--cat-ink-3)] opacity-60'}`}
    >
      {SIGNALOR_RING_PATHS.map((d, i) => (
        <path
          key={d}
          d={d}
          className={live ? 'cat-logo-signal' : undefined}
          // Paths are outermost first; the innermost line leads.
          style={live ? { animationDelay: `${(RING_COUNT - 1 - i) * RING_STAGGER_S}s` } : undefined}
        />
      ))}
    </svg>
  )
}
