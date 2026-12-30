'use client'

import { useState, useTransition, type ReactNode } from 'react'

import type { Choice } from '@/features/admin/lib/types'

interface StatusSelectProps {
  label: string
  status: string
  statuses: Choice[]
  onSave: (status: string) => Promise<void>
}

/** Change a row's status in place, with a message when saving fails. */
export function StatusSelect({ label, status, statuses, onSave }: StatusSelectProps): ReactNode {
  const [pending, start] = useTransition()
  const [failed, setFailed] = useState(false)
  return (
    <div className="flex flex-col gap-1">
      <select
        aria-label={label}
        value={status}
        disabled={pending}
        onChange={e => {
          const next = e.target.value
          setFailed(false)
          start(async () => {
            try {
              await onSave(next)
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
