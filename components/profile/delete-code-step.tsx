'use client'

import { useEffect, useState } from 'react'

import { OtpInput } from '@/components/auth/otp-input'
import { useResendCooldown } from '@/components/auth/use-resend-cooldown'
import { Loader2, Trash2 } from '@/lib/icons'

const CODE_LENGTH = 6

interface DeleteCodeStepProps {
  /** Where the code was emailed, shown so the person knows which inbox to open. */
  email: string
  /** The destructive button's text, e.g. "Delete my account". */
  confirmLabel: string
  busy: boolean
  /** Why the last attempt was refused (wrong code, or the delete failed). */
  error: string
  /** Email another code. Resolves true when it was sent. */
  onResend: () => Promise<boolean>
  onConfirm: (code: string) => void
  onCancel: () => void
}

/**
 * The last step before an irreversible delete: enter the 6-digit code that was
 * emailed to the owner. Deleting needs a deliberate click; the code never
 * submits on its own.
 */
export function DeleteCodeStep({
  email,
  confirmLabel,
  busy,
  error,
  onResend,
  onConfirm,
  onCancel,
}: DeleteCodeStepProps): JSX.Element {
  const [code, setCode] = useState('')
  const [boxesKey, setBoxesKey] = useState(0)
  const [resending, setResending] = useState(false)
  const [notice, setNotice] = useState('')
  const cooldown = useResendCooldown()

  const clearBoxes = (): void => {
    setCode('')
    setBoxesKey(key => key + 1)
  }

  // A refused code empties the boxes so the next try starts clean.
  useEffect(() => {
    if (error) {
      setCode('')
      setBoxesKey(key => key + 1)
    }
  }, [error])

  const handleResend = async (): Promise<void> => {
    setResending(true)
    setNotice('')
    if (await onResend()) {
      clearBoxes()
      setNotice('New code sent.')
      cooldown.restart()
    }
    setResending(false)
  }

  const waiting = cooldown.remaining > 0
  return (
    <div className="w-full basis-full space-y-3">
      <p className="text-muted-foreground text-[13px]">
        We emailed a 6-digit code to <span className="text-foreground font-medium">{email}</span>.
        Enter it to confirm. It expires in 10 minutes.
      </p>
      <OtpInput
        key={boxesKey}
        value={code}
        onChange={value => {
          setCode(value)
          setNotice('')
        }}
        length={CODE_LENGTH}
        disabled={busy}
        autoFocus
      />
      {error && (
        <p role="alert" className="text-xs font-medium text-[#E5484D]">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-xs font-medium text-[#047857]">
          {notice}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onConfirm(code)}
          disabled={busy || code.length !== CODE_LENGTH}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#E5484D] px-4 text-[13px] font-semibold text-white transition hover:bg-[#d13b40] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
          {confirmLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="border-border text-foreground hover:bg-accent inline-flex h-9 items-center rounded-md border px-4 text-[13px] font-medium transition disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => void handleResend()}
          disabled={busy || resending || waiting}
          className="text-muted-foreground hover:text-foreground ml-auto text-xs font-medium transition-colors disabled:opacity-60"
        >
          {resending
            ? 'Sending…'
            : waiting
              ? `Resend code in ${cooldown.remaining}s`
              : 'Resend code'}
        </button>
      </div>
    </div>
  )
}
