'use client'

import { useActionState, type ReactNode } from 'react'

import { PasswordField } from '@/features/admin/components/PasswordField'
import { acceptInviteAction, type AcceptState } from '@/features/admin/lib/actions'

const field = 'field h-[44px] px-4 text-[14px]'

export function AcceptInviteForm({
  token,
  email,
  suggested,
  returningUsername,
}: {
  token: string
  email: string
  suggested: string
  returningUsername: string | null
}): ReactNode {
  const [state, action, pending] = useActionState<AcceptState, FormData>(
    acceptInviteAction.bind(null, token),
    { error: null },
  )
  return (
    <form action={action} className="space-y-4">
      <div>
        <span className="text-ink mb-1.5 block text-[13px] font-medium">Email</span>
        <p className="field bg-mist text-ink-2 flex h-[44px] items-center border-transparent px-4 text-[14px]">
          {email}
        </p>
      </div>
      {returningUsername ? (
        <p className="bg-mist text-ink-2 rounded-[14px] px-3.5 py-2.5 text-[13px]">
          Welcome back. You&apos;ll sign in as{' '}
          <span className="text-ink font-medium">{returningUsername}</span>; choose a new password.
        </p>
      ) : (
        <>
          <div>
            <label htmlFor="name" className="text-ink mb-1.5 block text-[13px] font-medium">
              Your name
            </label>
            <input
              id="name"
              name="name"
              autoComplete="name"
              maxLength={60}
              defaultValue={state.name ?? ''}
              className={field}
            />
          </div>
          <div>
            <label htmlFor="username" className="text-ink mb-1.5 block text-[13px] font-medium">
              Username
            </label>
            <input
              id="username"
              name="username"
              autoComplete="username"
              required
              maxLength={150}
              defaultValue={state.username || suggested}
              pattern="[\w.@+\-]+"
              className={field}
            />
          </div>
        </>
      )}
      <PasswordField
        id="password"
        name="password"
        label="Password"
        autoComplete="new-password"
        minLength={8}
        hint="At least 8 characters. Avoid common words and anything like your name or email."
      />
      <PasswordField
        id="confirm"
        name="confirm"
        label="Confirm password"
        autoComplete="new-password"
        minLength={8}
      />
      {state.error ? (
        <p
          role="alert"
          className="bg-danger-soft text-danger rounded-[14px] px-3.5 py-2.5 text-[13px]"
        >
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="btn btn-solid h-[46px] w-full justify-center text-[15px]"
      >
        {pending ? 'Setting up…' : returningUsername ? 'Restore access' : 'Create account'}
      </button>
    </form>
  )
}
