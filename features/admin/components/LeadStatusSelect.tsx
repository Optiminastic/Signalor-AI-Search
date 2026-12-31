'use client'

import type { ReactNode } from 'react'

import { StatusSelect } from '@/features/admin/components/StatusSelect'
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
  return (
    <StatusSelect
      label="Lead status"
      status={status}
      statuses={statuses}
      onSave={next => setLeadStatusAction(kind, id, next)}
    />
  )
}
