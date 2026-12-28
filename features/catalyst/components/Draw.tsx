'use client'

import type { ReactNode } from 'react'

import { useReveal } from '@/hooks/useReveal'

interface DrawProps {
  /** Unique on its page: the diagrams inside draw once per visit under this name. */
  name: string
  className?: string
  children: ReactNode
}

/** A box whose diagrams draw themselves in the first time it is seen. Render it once its data is in. */
export function Draw({ name, className, children }: DrawProps): JSX.Element {
  return (
    <div {...useReveal<HTMLDivElement>(name, true)} className={className}>
      {children}
    </div>
  )
}
