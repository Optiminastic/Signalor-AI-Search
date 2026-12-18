'use client'

import Link from 'next/link'
import { useActionState, type ReactNode } from 'react'

import { redeemEmailLinkAction, type FormState } from '@/features/admin/lib/actions'

/**
 * Signs in only when the person presses Continue, never on page load, so a mail
 * scanner that opens links can't use up the one-time link.
 */
export function EmailLinkContinue({ token }: { token: string }): ReactNode {
  const [state, action, pending] = useActionState<FormState, FormData>(redeemEmailLinkAction, {
    error: null,
  })
  if (state.error)
    return (
      <div className="space-y-4">
        <p
          role="alert"
          className="bg-danger-soft text-danger rounded-[14px] px-3.5 py-2.5 text-[13px]"
        >
          {state.error}
        </p>
        <Link href="/login" className="btn h-[46px] w-full justify-center text-[15px]">
          Back to sign in
        </Link>
      </div>
    )
  return (
    <form action={action}>
      <input type="hidden" name="token" value={token} />
      <button
        type="submit"
        disabled={pending}
        autoFocus
        className="btn btn-solid h-[46px] w-full justify-center text-[15px]"
      >
        {pending ? 'Signing in…' : 'Continue to the admin console'}
      </button>
    </form>
  )
}
