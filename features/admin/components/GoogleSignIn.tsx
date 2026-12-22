'use client'

import Script from 'next/script'
import { useCallback, useRef, useState, useTransition, type ReactNode } from 'react'

import { googleLoginAction } from '@/features/admin/lib/actions'

type GoogleCredential = { credential?: string }

type GoogleIdentity = {
  initialize: (options: {
    client_id: string
    callback: (response: GoogleCredential) => void
    ux_mode: 'popup'
  }) => void
  renderButton: (el: HTMLElement, options: Record<string, string | number>) => void
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } }
  }
}

// Google's button is at most 400px wide; it is drawn once, at the card's width.
const MAX_BUTTON_WIDTH = 400

/**
 * "Continue with Google" for staff. Google's own button hands back a signed token;
 * the backend checks it and lets the person in only if that email is active staff.
 */
export function GoogleSignIn({ clientId }: { clientId: string }): ReactNode {
  const box = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const onCredential = useCallback((response: GoogleCredential): void => {
    const credential = response.credential
    if (!credential) {
      setError('Google sign-in did not finish. Try again.')
      return
    }
    setError(null)
    startTransition(async () => {
      const result = await googleLoginAction(credential)
      if (result?.error) setError(result.error)
    })
  }, [])

  const renderButton = useCallback((): void => {
    const el = box.current
    const google = window.google
    if (!el || !google) return
    google.accounts.id.initialize({ client_id: clientId, callback: onCredential, ux_mode: 'popup' })
    google.accounts.id.renderButton(el, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text: 'continue_with',
      shape: 'pill',
      logo_alignment: 'center',
      width: Math.min(MAX_BUTTON_WIDTH, el.clientWidth),
    })
  }, [clientId, onCredential])

  return (
    <div>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={renderButton}
      />
      <div
        ref={box}
        aria-busy={pending}
        className={`flex min-h-[44px] w-full justify-center ${pending ? 'pointer-events-none opacity-60' : ''}`}
      />
      {pending ? <p className="text-ink-3 mt-2 text-center text-[13px]">Signing in…</p> : null}
      {error ? (
        <p
          role="alert"
          className="bg-danger-soft text-danger mt-3 rounded-[14px] px-3.5 py-2.5 text-[13px]"
        >
          {error}
        </p>
      ) : null}
    </div>
  )
}
