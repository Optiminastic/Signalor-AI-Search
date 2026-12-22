'use client'

import { useTransition, type ReactNode } from 'react'

import { acknowledgeAlertAction, runAlertChecksAction } from '@/features/admin/lib/actions'

export function AcknowledgeButton({ id, title }: { id: number; title: string }): ReactNode {
  const [pending, start] = useTransition()
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`Acknowledge: ${title}`}
      onClick={() => start(() => acknowledgeAlertAction(id))}
      className="btn btn-sm"
    >
      {pending ? 'Saving…' : 'Acknowledge'}
    </button>
  )
}

export function RunChecksButton(): ReactNode {
  const [pending, start] = useTransition()
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => runAlertChecksAction())}
      className="btn btn-solid"
    >
      {pending ? 'Checking…' : 'Run checks now'}
    </button>
  )
}
