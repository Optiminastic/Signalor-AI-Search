import { cn } from '@/features/site/lib/utils'

interface TickMeterProps {
  /** 0-100. */
  value: number
  total?: number
  /** Track colour for empty ticks; defaults to the marketing muted track. */
  emptyClassName?: string
}

/** The segmented tick bar used for every score on the marketing site (DESIGN.md §0.4). */
export function TickMeter({
  value,
  total = 24,
  emptyClassName = 'bg-neutral-200',
}: TickMeterProps): React.JSX.Element {
  const filled = Math.round((Math.min(Math.max(value, 0), 100) / 100) * total)
  return (
    <div className="flex gap-[2px]" aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cn('h-3.5 w-[3px] rounded-[1px]', i < filled ? 'bg-primary' : emptyClassName)}
        />
      ))}
    </div>
  )
}
