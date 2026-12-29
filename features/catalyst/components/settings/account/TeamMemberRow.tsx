'use client'

import { useState } from 'react'

import { TD } from '../shared/settings-styles'
import { StatusChip } from '../shared/StatusChip'

import { initialsOf } from './profile-form'
import type { TeamRow } from './team-rows'

interface TeamMemberRowProps {
  row: TeamRow
  isYou: boolean
  busy: boolean
  onRemove: (id: number) => void
}

interface RemoveControlProps {
  id: number
  busy: boolean
  onRemove: (id: number) => void
}

const LINK = 'text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]'

/** Removing asks once more, in the same place. */
function RemoveControl({ id, busy, onRemove }: RemoveControlProps): JSX.Element {
  const [asking, setAsking] = useState(false)
  if (!asking) {
    return (
      <button type="button" className={LINK} onClick={() => setAsking(true)}>
        Remove
      </button>
    )
  }
  return (
    <span className="inline-flex gap-3">
      <button type="button" className={LINK} onClick={() => setAsking(false)}>
        Keep
      </button>
      <button
        type="button"
        disabled={busy}
        className="text-[12.5px] font-medium text-[#b3261e] dark:text-[#ff8a80]"
        onClick={() => onRemove(id)}
      >
        Remove access
      </button>
    </span>
  )
}

/** One person on the team. */
export function TeamMemberRow({ row, isYou, busy, onRemove }: TeamMemberRowProps): JSX.Element {
  return (
    <tr>
      <td className={`${TD} w-full max-w-0`}>
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-[var(--cat-hover)] text-[10px] font-semibold text-[var(--cat-ink-2)]">
            {initialsOf(row.email)}
          </span>
          <span className="truncate font-medium" title={row.email}>
            {row.email}
          </span>
          {isYou && <StatusChip tone="plain">You</StatusChip>}
        </span>
      </td>
      <td className={`${TD} whitespace-nowrap`}>
        {row.pending ? <StatusChip tone="warn">Invited</StatusChip> : row.access}
      </td>
      <td className={`${TD} text-right whitespace-nowrap`}>
        {row.id !== null && <RemoveControl id={row.id} busy={busy} onRemove={onRemove} />}
      </td>
    </tr>
  )
}
