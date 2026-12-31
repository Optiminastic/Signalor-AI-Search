'use client'

import type { ReactNode } from 'react'

import { LockedCard } from '@/features/catalyst/components/access/LockedCard'
import { UnlockButton } from '@/features/catalyst/components/access/UnlockButton'
import { useAccess } from '@/features/catalyst/components/access/useAccess'

/** Pixels kept clear at the top of a blurred section, and of a blurred card. */
const SECTION_CLEAR_PX = 240
const CARD_CLEAR_PX = 150

interface AccessGateProps {
  /** The section's name in the server's access map. */
  section: string
  /** What to call it on the button and the lock card: "Competitors". */
  label: string
  /** One dashboard card, not a whole tab: it keeps its own height and a shorter clear top. */
  card?: boolean
  children: ReactNode
}

type BlurredProps = Readonly<Omit<AccessGateProps, 'section'>>

const SECTION_FRAME = 'relative max-h-[640px] min-h-0 flex-1 overflow-hidden rounded-2xl'
const CARD_FRAME =
  'relative flex min-w-0 flex-col overflow-hidden rounded-2xl [&>*:first-child]:flex-1'

/**
 * The top of the section stays clear. The rest sits under a blur with the unlock button on it.
 * The server has already swapped the rows below the top for placeholders, so the blur is only
 * how it looks, not what protects the data.
 */
function Blurred({ label, card, children }: BlurredProps): JSX.Element {
  return (
    <div className={card ? CARD_FRAME : SECTION_FRAME}>
      {children}
      <div
        style={{ top: card ? CARD_CLEAR_PX : SECTION_CLEAR_PX }}
        className="absolute inset-x-0 bottom-0 flex items-end justify-center bg-gradient-to-b from-transparent to-[var(--cat-card)] pb-8 backdrop-blur-[6px]"
      >
        <UnlockButton label={label} />
      </div>
    </div>
  )
}

/** Shows a dashboard section whole, half hidden or not at all, by what the account has paid for. */
export function AccessGate({ section, label, card, children }: AccessGateProps): JSX.Element {
  const state = useAccess(section)
  if (state === 'locked') return <LockedCard label={label} />
  if (state === 'blurred') {
    return (
      <Blurred label={label} card={card}>
        {children}
      </Blurred>
    )
  }
  return <>{children}</>
}
