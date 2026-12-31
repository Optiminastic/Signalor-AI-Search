'use client'

import type { ReactNode } from 'react'

import { LockedCard } from '@/features/catalyst/components/access/LockedCard'
import { UnlockButton } from '@/features/catalyst/components/access/UnlockButton'
import { useAccess } from '@/features/catalyst/components/access/useAccess'

/** How far down a blurred card stays clear: the header and the first rows. */
const CLEAR_PX = 150

interface CardGateProps {
  /** The section's name in the server's access map. */
  section: string
  /** What to call it on the button and the lock card: "Citations". */
  label: string
  /** Pixels at the top that stay clear before the blur starts. */
  clear?: number
  children: ReactNode
}

/**
 * The same look as the Prompts tab for one dashboard card: the top stays clear, the rest sits
 * under a blur with the unlock button on it. The server already replaced the hidden rows, so the
 * blur is how it looks, not what protects the data.
 */
export function CardGate({
  section,
  label,
  clear = CLEAR_PX,
  children,
}: CardGateProps): JSX.Element {
  const state = useAccess(section)
  if (state === 'locked') return <LockedCard label={label} />
  if (state !== 'blurred') return <>{children}</>
  return (
    <div className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl [&>*:first-child]:flex-1">
      {children}
      <div
        style={{ top: clear }}
        className="absolute inset-x-0 bottom-0 flex items-end justify-center bg-gradient-to-b from-transparent to-[var(--cat-card)] pb-8 backdrop-blur-[6px]"
      >
        <UnlockButton label={label} />
      </div>
    </div>
  )
}
