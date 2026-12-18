'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

import { authClient } from '@/lib/auth-client'
import { ArrowLeft, Loader2 } from '@/lib/icons'
import { routes } from '@/lib/routes'
import { persistAccountType, sendVerificationOtp, verifyOtp } from '@/services/onboarding.service'
import { useOnboardingStore } from '@/stores/useOnboardingStore'

import { OtpInput } from './otp-input'
import { useResendCooldown } from './use-resend-cooldown'

const OTP_LENGTH = 6

/** Step 3: verify the 6-digit code sent to the email. */
export function OtpForm(): JSX.Element {
  const router = useRouter()
  const { email, authMode, accountType, companyName, userName, userRole, setStep } =
    useOnboardingStore()
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  // Bumped to remount the boxes: empties them and puts the cursor back on the first.
  const [boxesKey, setBoxesKey] = useState(0)
  const cooldown = useResendCooldown()

  const clearBoxes = (): void => {
    setOtp('')
    setBoxesKey(key => key + 1)
  }

  const handleVerify = async (code: string): Promise<void> => {
    setLoading(true)
    setError('')
    setNotice('')
    try {
      const result = await verifyOtp(email, code)
      if (!result.ok) {
        setError(result.error ?? 'Invalid or expired code. Please try again.')
        clearBoxes()
        return
      }

      if (authMode === 'sign-up') {
        // Persist the account type (+ agency name / role for agencies) now that
        // the email is verified, then continue into the product onboarding wizard.
        if (userName) await authClient.updateUser({ name: userName }).catch(() => {})
        await persistAccountType(email, accountType, {
          agencyName: companyName,
          role: userRole,
        })
        router.push(routes.onboarding)
      } else {
        setStep('complete')
      }
    } catch {
      setError('Invalid or expired code. Please try again.')
      clearBoxes()
    } finally {
      setLoading(false)
    }
  }

  // The sixth digit (typed or pasted) verifies on its own; no extra click.
  const handleCodeChange = (value: string): void => {
    setOtp(value)
    setNotice('')
    if (value.length === OTP_LENGTH && !loading) void handleVerify(value)
  }

  const handleSubmit = (e: FormEvent): void => {
    e.preventDefault()
    if (otp.length === OTP_LENGTH && !loading) void handleVerify(otp)
  }

  const handleResend = async (): Promise<void> => {
    setResending(true)
    setError('')
    setNotice('')
    try {
      const sent = await sendVerificationOtp(email)
      if (!sent.ok) {
        setError(sent.error ?? 'Failed to resend code.')
        return
      }
      clearBoxes()
      setNotice(`New code sent to ${email}.`)
      cooldown.restart()
    } catch {
      setError('Failed to resend code.')
    } finally {
      setResending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <button
        type="button"
        onClick={() => setStep('auth-method')}
        className="text-muted-foreground hover:text-foreground -mt-1 flex items-center gap-1 text-[11px] font-medium transition-colors"
      >
        <ArrowLeft className="h-3 w-3" />
        Back
      </button>

      <div className="space-y-2.5">
        <p className="text-[13px] font-light text-neutral-400">
          We sent a code to{' '}
          <span className="text-foreground font-medium">{email || 'your email'}</span>
        </p>
        <OtpInput
          key={boxesKey}
          value={otp}
          onChange={handleCodeChange}
          length={OTP_LENGTH}
          disabled={loading}
          autoFocus
        />
      </div>

      {error && (
        <p role="alert" className="text-destructive text-[11px] font-medium">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-[11px] font-medium text-[#047857]">
          {notice}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || otp.length !== OTP_LENGTH}
        className="auth-cta-btn flex h-10 w-full items-center justify-center gap-1.5 rounded-md text-[15px] font-medium text-white"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Verifying…
          </>
        ) : (
          'Verify'
        )}
      </button>

      <button
        type="button"
        onClick={handleResend}
        disabled={resending || cooldown.remaining > 0}
        className="text-muted-foreground hover:text-foreground h-8 w-full text-xs font-medium transition-colors disabled:opacity-60"
      >
        {resending
          ? 'Resending…'
          : cooldown.remaining > 0
            ? `Resend code in ${cooldown.remaining}s`
            : 'Resend code'}
      </button>
    </form>
  )
}
