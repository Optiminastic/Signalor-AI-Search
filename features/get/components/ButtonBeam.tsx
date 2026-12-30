'use client'

import { BorderBeam } from 'border-beam'
import type { ReactNode } from 'react'

import { useHomeTheme } from '@/features/site/components/home/home-theme'
import { cn } from '@/lib/utils'

/** Matches the button's `rounded-lg`, so the beam hugs its edge. */
const BEAM_RADIUS = 8

interface ButtonBeamProps {
  /** Sizing goes here: the parent lays out this wrapper, not the button in it. */
  className?: string
  children: ReactNode
}

/**
 * The light that runs around the dashboard's main button (PrimaryButton), for the page's
 * own links and buttons. It stands still under reduced motion.
 */
export function ButtonBeam({ className, children }: ButtonBeamProps): JSX.Element {
  const { dark } = useHomeTheme()
  return (
    <BorderBeam
      borderRadius={BEAM_RADIUS}
      size="sm"
      theme={dark ? 'dark' : 'light'}
      className={cn(
        'inline-flex min-w-0 shrink-0 flex-col items-stretch overflow-visible!',
        className,
      )}
    >
      {children}
    </BorderBeam>
  )
}
