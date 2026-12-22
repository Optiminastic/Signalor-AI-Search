import { cn } from '@/features/site/lib/utils'

interface SignalRingsProps {
  className?: string
}

const RADII = [90, 160, 230, 300, 370]

/** Thin concentric rings, the Signalor logo motif, as a quiet background. */
export function SignalRings({ className }: SignalRingsProps): React.JSX.Element {
  return (
    <svg
      aria-hidden
      viewBox="0 0 800 800"
      fill="none"
      className={cn('pointer-events-none absolute', className)}
    >
      {RADII.map((radius, index) => (
        <circle
          key={radius}
          cx="400"
          cy="400"
          r={radius}
          stroke="currentColor"
          strokeWidth="1.25"
          opacity={0.9 - index * 0.15}
        />
      ))}
    </svg>
  )
}
