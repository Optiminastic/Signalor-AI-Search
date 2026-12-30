'use client'

import type { ReactNode } from 'react'

import { LockedCard } from '@/features/catalyst/components/access/LockedCard'
import { UnlockButton } from '@/features/catalyst/components/access/UnlockButton'
import { useAccess } from '@/features/catalyst/components/access/useAccess'

interface AccessGateProps {
  /** The section's name in the server's access map. */
  section: string
  /** What to call it on the button and the lock card: "Competitors". */
  label: string
  children: ReactNode
}

/**
 * The top of the section stays clear. The rest sits under a blur with the unlock button on it.
 * The server has already swapped the rows below the top for placeholders, so the blur is only
 * how it looks, not what protects the data.
 */
function Blurred({ label, children }: Omit<AccessGateProps, 'section'>): JSX.Element {
  return (
    <div className="relative max-h-[640px] min-h-0 flex-1 overflow-hidden rounded-2xl">
      {children}
      <div className="absolute inset-x-0 top-[240px] bottom-0 flex items-end justify-center bg-gradient-to-b from-transparent to-[var(--cat-card)] pb-8 backdrop-blur-[6px]">
        <UnlockButton label={label} />
      </div>
    </div>
  )
}

/** Shows a dashboard section whole, half hidden or not at all, by what the account has paid for. */
export function AccessGate({ section, label, children }: AccessGateProps): JSX.Element {
  const state = useAccess(section)
  if (state === 'locked') return <LockedCard label={label} />
  if (state === 'blurred') return <Blurred label={label}>{children}</Blurred>
  return <>{children}</>
}
