import { cn } from '@/lib/utils'

interface CalmBackdropProps {
  /** On a near-black panel the red glow is stronger and the grid is left out. */
  onDark?: boolean
  /** Put the glow in the middle, for a wide panel with centred content. */
  centered?: boolean
}

/** A soft tint of the brand red over a faint grid. Sits behind the content of a `relative isolate` box. */
export function CalmBackdrop({ onDark = false, centered = false }: CalmBackdropProps): JSX.Element {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      {!onDark && <div className="home-grid-bg absolute inset-0" />}
      <div
        className={cn(
          'absolute inset-0 to-transparent to-65%',
          centered ? 'bg-radial-[at_50%_0%]' : 'bg-radial-[at_80%_0%]',
          onDark ? 'from-primary/35' : 'from-primary/15',
        )}
      />
    </div>
  )
}
