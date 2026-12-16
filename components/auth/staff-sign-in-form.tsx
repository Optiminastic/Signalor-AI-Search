'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

import { AUTH_FIELD } from '@/components/auth/field-styles'
import { signIn } from '@/lib/auth-client'
import { routes } from '@/lib/routes'

const LABEL = 'text-foreground text-[13px] font-medium'

/**
 * Email + password sign-in for listed staff accounts only (no inbox, so no code).
 * The login server refuses passwords for every other email.
 */
export function StaffSignInForm(): JSX.Element {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error: failed } = await signIn.email({ email: email.trim(), password })
    setLoading(false)
    if (failed) return setError(failed.message || 'Wrong email or password.')
    router.push(routes.customers)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <h1 className="text-foreground text-xl font-semibold">Staff sign in</h1>
        <p className="text-muted-foreground mt-1 text-[13px]">
          For Signalor staff accounts only. Customers sign in on the normal sign-in page.
        </p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="staff-email" className={LABEL}>
          Email
        </label>
        <input
          id="staff-email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className={AUTH_FIELD}
          required
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="staff-password" className={LABEL}>
          Password
        </label>
        <input
          id="staff-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className={AUTH_FIELD}
          required
        />
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-red-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={loading || !email || !password}
        className="auth-cta-btn h-10 w-full rounded-md text-[13px] font-semibold disabled:opacity-60"
      >
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
