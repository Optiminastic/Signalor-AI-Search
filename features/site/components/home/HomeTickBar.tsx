import { cn } from '@/lib/utils'

interface HomeTickBarProps {
  /** 0 to 100. */
  value: number
  /** What the meter measures, for screen readers. */
  label: string
  ticks?: number
  /** On a dark card the empty ticks need a light track. */
  onDark?: boolean
}

const DEFAULT_TICKS = 24

/** The segmented tick meter (DESIGN.md 0.4) in the home page's tokens, light and dark. */
export function HomeTickBar({
  value,
  label,
  ticks = DEFAULT_TICKS,
  onDark = false,
}: HomeTickBarProps): JSX.Element {
  const clamped = Math.min(100, Math.max(0, value))
  const filled = Math.round((clamped / 100) * ticks)
  const track = onDark ? 'bg-white/15' : 'bg-foreground/10'
  return (
    <div
      role="img"
      aria-label={`${label}: ${Math.round(clamped)} out of 100`}
      className="flex items-center gap-[2px]"
    >
      {Array.from({ length: ticks }, (_, i) => (
        <span
          key={i}
          className={cn('h-3.5 w-[3px] rounded-[1px]', i < filled ? 'bg-primary' : track)}
        />
      ))}
    </div>
  )
}
