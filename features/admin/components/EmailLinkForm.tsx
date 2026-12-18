'use client'

import { useActionState, type ReactNode } from 'react'

import { requestEmailLinkAction, type EmailLinkState } from '@/features/admin/lib/actions'

/** "Continue with email": staff get a one-time sign-in link by email. */
export function EmailLinkForm(): ReactNode {
  const [state, action, pending] = useActionState<EmailLinkState, FormData>(
    requestEmailLinkAction,
    { error: null },
  )
  if (state.sentTo)
    return (
      <p role="status" className="bg-mist text-ink-2 rounded-[14px] px-3.5 py-3 text-[13px]">
        If <strong className="text-ink">{state.sentTo}</strong> is on the staff team, a sign-in link
        is on its way. It works once and expires in 15 minutes.
      </p>
    )
  return (
    <form action={action} className="space-y-2.5">
      <label htmlFor="link-email" className="sr-only">
        Work email
      </label>
      <div className="flex gap-2">
        <input
          id="link-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@optiminastic.com"
          required
          className="field h-[44px] min-w-0 flex-1 px-4 text-[14px]"
        />
        <button
          type="submit"
          disabled={pending}
          className="btn h-[44px] shrink-0 justify-center px-4 text-[14px]"
        >
          {pending ? 'Sending…' : 'Continue with email'}
        </button>
      </div>
      {state.error ? (
        <p
          role="alert"
          className="bg-danger-soft text-danger rounded-[14px] px-3.5 py-2.5 text-[13px]"
        >
          {state.error}
        </p>
      ) : null}
    </form>
  )
}
