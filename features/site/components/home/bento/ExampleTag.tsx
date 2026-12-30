import { cn } from '@/lib/utils'

/** Marks a card's figures as an illustration, not a real customer's results. */
export function ExampleTag({ onDark = false }: { onDark?: boolean }): JSX.Element {
  return (
    <span
      data-example-tag=""
      className={cn(
        'rounded-full px-2 py-0.5 text-[11px] font-medium',
        onDark ? 'bg-white/10 text-white/70' : 'bg-muted text-muted-foreground',
      )}
    >
      Example
    </span>
  )
}
