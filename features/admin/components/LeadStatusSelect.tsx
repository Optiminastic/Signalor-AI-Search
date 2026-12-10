'use client'

import { useState, useTransition, type ReactNode } from 'react'

import { setLeadStatusAction } from '@/features/admin/lib/actions'
import type { Choice, LeadKind } from '@/features/admin/lib/types'

interface LeadStatusSelectProps {
  kind: LeadKind
  id: number
  status: string
  statuses: Choice[]
}

/** Change a lead's status in place; the backend audits every change. */
export function LeadStatusSelect({ kind, id, status, statuses }: LeadStatusSelectProps): ReactNode {
  const [pending, start] = useTransition()
  const [failed, setFailed] = useState(false)
  return (
    <div className="flex flex-col gap-1">
      <select
        aria-label="Lead status"
        value={status}
        disabled={pending}
        onChange={e => {
          const next = e.target.value
          setFailed(false)
          start(async () => {
            try {
              await setLeadStatusAction(kind, id, next)
            } catch {
              setFailed(true)
            }
          })
        }}
        className={`field w-auto ${pending ? 'opacity-60' : ''}`}
      >
        {statuses.map(s => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      {failed ? (
        <span role="alert" className="text-danger text-[11.5px]">
          Couldn&apos;t save. Try again.
        </span>
      ) : null}
    </div>
  )
}
