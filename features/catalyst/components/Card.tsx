'use client'

import type { ReactNode } from 'react'

import { useReveal } from '@/hooks/useReveal'

interface CardProps {
  children: ReactNode
  className?: string
  /** Set once the data is in: the diagrams inside draw the first time the card is seen. */
  draw?: string
}

export function Card({ children, className = '', draw }: CardProps): JSX.Element {
  const { ref, 'data-reveal': phase } = useReveal<HTMLDivElement>(draw ?? '', Boolean(draw))
  return (
    <div
      ref={ref}
      data-reveal={draw ? phase : undefined}
      // cat-card-edge: BoardUI's 1px light top-line in dark mode (see globals.css).
      className={`cat-card-edge flex flex-col rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-3 ${className}`}
    >
      {children}
    </div>
  )
}
