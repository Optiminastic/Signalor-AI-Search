'use client'

import { useState, useTransition, type ReactNode } from 'react'

import { revealPhoneAction } from '@/features/admin/lib/actions'

/** Shows the masked number; "Show" fetches the full one, and the backend records who looked. */
export function PhoneReveal({ email, masked }: { email: string; masked: string }): ReactNode {
  const [phone, setPhone] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [pending, start] = useTransition()

  if (phone) return <span className="tabular-nums">{phone}</span>
  return (
    <span className="inline-flex items-center gap-2">
      <span className="tabular-nums">{masked}</span>
      <button
        type="button"
        disabled={pending}
        title="Showing the number is recorded in the audit log"
        onClick={() =>
          start(async () => {
            try {
              setPhone(await revealPhoneAction(email))
            } catch {
              setFailed(true)
            }
          })
        }
        className="text-primary-ink text-[12px] font-medium hover:underline disabled:opacity-60"
      >
        {pending ? 'Showing…' : failed ? 'Try again' : 'Show'}
      </button>
    </span>
  )
}
