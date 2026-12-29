'use client'

// From prompt-kit (https://www.prompt-kit.com/docs/text-shimmer, github.com/ibelick/prompt-kit).
// Kept as published, with a return type and named constants added for this repo's lint rules.
import { cn } from '@/lib/utils'

export type TextShimmerProps = {
  as?: string
  duration?: number
  spread?: number
  children: React.ReactNode
} & React.HTMLAttributes<HTMLElement>

const MIN_SPREAD = 5
const MAX_SPREAD = 45
const CENTRE = 50

export function TextShimmer({
  as = 'span',
  className,
  duration = 4,
  spread = 20,
  children,
  ...props
}: TextShimmerProps): JSX.Element {
  const dynamicSpread = Math.min(Math.max(spread, MIN_SPREAD), MAX_SPREAD)
  const Component = as as React.ElementType

  return (
    <Component
      className={cn(
        'bg-size-[200%_auto] bg-clip-text font-medium text-transparent',
        'animate-[shimmer_4s_infinite_linear] motion-reduce:animate-none',
        className,
      )}
      style={{
        backgroundImage: `linear-gradient(to right, var(--muted-foreground) ${String(CENTRE - dynamicSpread)}%, var(--foreground) 50%, var(--muted-foreground) ${String(CENTRE + dynamicSpread)}%)`,
        animationDuration: `${String(duration)}s`,
      }}
      {...props}
    >
      {children}
    </Component>
  )
}
