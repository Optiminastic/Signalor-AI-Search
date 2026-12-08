'use client'

import { useActionState, type ReactNode } from 'react'

import { PasswordField } from '@/components/PasswordField'
import { acceptInviteAction, type AcceptState } from '@/lib/actions'

const field = 'field h-[44px] px-4 text-[14px]'

export function AcceptInviteForm({ token, email, suggested, returningUsername }: { token: string; email: string; suggested: string; returningUsername: string | null }): ReactNode {
  const [state, action, pending] = useActionState<AcceptState, FormData>(acceptInviteAction.bind(null, token), { error: null })
  return (
    <form action={action} className="space-y-4">
      <div>
        <span className="mb-1.5 block text-[13px] font-medium text-ink">Email</span>
        <p className="field flex h-[44px] items-center border-transparent bg-mist px-4 text-[14px] text-ink-2">{email}</p>
      </div>
      {returningUsername ? (
        <p className="rounded-[14px] bg-mist px-3.5 py-2.5 text-[13px] text-ink-2">
          Welcome back. You&apos;ll sign in as <span className="font-medium text-ink">{returningUsername}</span>; choose a new password.
        </p>
      ) : (
        <>
          <div>
            <label htmlFor="name" className="mb-1.5 block text-[13px] font-medium text-ink">Your name</label>
            <input id="name" name="name" autoComplete="name" maxLength={60} defaultValue={state.name ?? ''} className={field} />
          </div>
          <div>
            <label htmlFor="username" className="mb-1.5 block text-[13px] font-medium text-ink">Username</label>
            <input id="username" name="username" autoComplete="username" required maxLength={150} defaultValue={state.username || suggested} pattern="[\w.@+\-]+" className={field} />
          </div>
        </>
      )}
      <PasswordField id="password" name="password" label="Password" autoComplete="new-password" minLength={8} hint="At least 8 characters. Avoid common words and anything like your name or email." />
      <PasswordField id="confirm" name="confirm" label="Confirm password" autoComplete="new-password" minLength={8} />
      {state.error ? <p role="alert" className="rounded-[14px] bg-danger-soft px-3.5 py-2.5 text-[13px] text-danger">{state.error}</p> : null}
      <button type="submit" disabled={pending} className="btn btn-solid h-[46px] w-full justify-center text-[15px]">
        {pending ? 'Setting up…' : returningUsername ? 'Restore access' : 'Create account'}
      </button>
    </form>
  )
}
