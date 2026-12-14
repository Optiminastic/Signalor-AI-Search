'use client'

import { useState } from 'react'

import { useActiveProject } from '@/hooks/useActiveProject'
import { useCompetitorEdits } from '@/hooks/useCompetitorEdits'
import { Trash2 } from '@/lib/icons'

interface RemoveCompetitorButtonProps {
  id: number
  name: string
}

const BTN =
  'relative z-10 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium transition-colors'

/** Removes a competitor after a second click, now and from every later analysis. */
export function RemoveCompetitorButton({ id, name }: RemoveCompetitorButtonProps): JSX.Element {
  const { slug } = useActiveProject()
  const { remove, removingId } = useCompetitorEdits(slug)
  const [confirming, setConfirming] = useState(false)
  const busy = removingId === id

  if (!confirming) {
    return (
      <button
        type="button"
        aria-label={`Remove ${name}`}
        onClick={() => setConfirming(true)}
        className={`${BTN} text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]`}
      >
        <Trash2 size={12} /> Remove
      </button>
    )
  }
  return (
    <button
      type="button"
      disabled={busy}
      onBlur={() => setConfirming(false)}
      onClick={() => void remove(id).catch(() => setConfirming(false))}
      className={`${BTN} bg-[rgba(224,74,61,.1)] text-[#c53f34] hover:bg-[rgba(224,74,61,.16)]`}
    >
      <Trash2 size={12} /> {busy ? 'Removing…' : `Remove ${name}?`}
    </button>
  )
}
