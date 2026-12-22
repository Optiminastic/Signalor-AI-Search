'use client'

import { useTransition, type ReactNode } from 'react'

import { removeOverrideAction } from '@/features/admin/lib/actions'

export function RemoveOverrideButton({
  email,
  limitKey,
  label,
}: {
  email: string
  limitKey: string
  label: string
}): ReactNode {
  const [pending, start] = useTransition()
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`Remove override for ${label}`}
      onClick={() => start(() => removeOverrideAction(email, limitKey))}
      className="text-primary-ink text-[12px] font-medium hover:underline disabled:opacity-50"
    >
      {pending ? 'Removing…' : 'Remove'}
    </button>
  )
}
