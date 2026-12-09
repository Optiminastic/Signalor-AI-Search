'use client'

import { useActionState, type ReactNode } from 'react'

import { PasswordField } from '@/features/admin/components/PasswordField'
import { loginAction, type LoginState } from '@/features/admin/lib/actions'

const field = 'field h-[44px] px-4 text-[14px]'

export function LoginForm({ expired }: { expired: boolean }): ReactNode {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {
    error: null,
  })
  const message = state.error ?? (expired ? 'Your session ended. Sign in again.' : null)
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="identifier" className="text-ink mb-1.5 block text-[13px] font-medium">
          Username or email
        </label>
        <input
          id="identifier"
          name="identifier"
          autoComplete="username"
          required
          autoFocus
          defaultValue={state.identifier ?? ''}
          className={field}
        />
      </div>
      <PasswordField
        id="password"
        name="password"
        label="Password"
        autoComplete="current-password"
      />
      {message ? (
        <p
          role="alert"
          className={`rounded-[14px] px-3.5 py-2.5 text-[13px] ${state.error ? 'bg-danger-soft text-danger' : 'bg-mist text-ink-2'}`}
        >
          {message}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="btn btn-solid h-[46px] w-full justify-center text-[15px]"
      >
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
