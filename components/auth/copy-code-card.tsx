'use client'

import { useCallback, useEffect, useState } from 'react'

import { SignalorMark } from '@/components/SignalorMark'
import { CheckCircle2 } from '@/lib/icons'

const CODE_PATTERN = /^\d{4,8}$/
const RESET_COPIED_MS = 2500

/** The code is carried in the URL fragment, which is never sent to a server. */
function readCodeFromHash(): string | null {
  const code = window.location.hash.slice(1)
  return CODE_PATTERN.test(code) ? code : null
}

/** Drop the code from the address bar and history once it has been read. */
function clearHash(): void {
  window.history.replaceState(null, '', window.location.pathname)
}

/** Landing page for the email's "Copy code" button: copies the code, then shows it. */
export function CopyCodeCard(): JSX.Element {
  const [code, setCode] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)

  const copy = useCallback(async (value: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value)
      setFailed(false)
      setCopied(true)
      window.setTimeout(() => setCopied(false), RESET_COPIED_MS)
    } catch {
      // Clipboard needs a user gesture in some browsers; the button below retries.
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    const found = readCodeFromHash()
    if (!found) return
    setCode(found)
    clearHash()
    void copy(found)
  }, [copy])

  return (
    <main className="grid min-h-svh place-items-center bg-neutral-50 p-4">
      <div className="shadow-input w-full max-w-sm rounded-xl border border-black/8 bg-white p-6 text-center">
        <SignalorMark className="mx-auto mb-4 h-8 w-8" />
        {code ? (
          <>
            <p className="text-foreground text-[15px] font-semibold">
              {copied ? 'Code copied' : 'Your verification code'}
            </p>
            <p className="my-4 rounded-lg border border-neutral-200 bg-neutral-50 py-3 font-mono text-3xl font-bold tracking-[0.35em] select-all">
              {code}
            </p>
            <button
              type="button"
              onClick={() => void copy(code)}
              className="auth-cta-btn flex h-10 w-full items-center justify-center gap-2 rounded-md text-[13px] font-medium text-white"
            >
              {copied && <CheckCircle2 className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy code'}
            </button>
            {failed && (
              <p role="alert" className="mt-3 text-xs text-neutral-500">
                Your browser blocked copying. Press Copy code, or select the code above.
              </p>
            )}
            <p className="mt-4 text-xs font-light text-neutral-400">
              Now return to the SignalorAI tab and paste it in.
            </p>
          </>
        ) : (
          <p className="text-[13px] text-neutral-500">
            This link has no code. Open the button in your latest verification email.
          </p>
        )}
      </div>
    </main>
  )
}
