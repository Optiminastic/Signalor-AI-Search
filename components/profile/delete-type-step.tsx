'use client'

import { useId, useState, type FormEvent } from 'react'

import { CopyButton } from '@/features/catalyst/components/CopyButton'
import { Loader2, Trash2 } from '@/lib/icons'

import { matchesTyped } from './delete-confirm-match'

interface DeleteTypeStepProps {
  /** What must be typed: a phrase ("delete my account") or the brand's name. */
  typeText: string
  copyLabel: string
  sending: boolean
  error: string
  onSendCode: () => void
  onCancel: () => void
}

/** Step 1: type the phrase or name (or copy it), then ask for the emailed code. */
export function DeleteTypeStep({
  typeText,
  copyLabel,
  sending,
  error,
  onSendCode,
  onCancel,
}: DeleteTypeStepProps): JSX.Element {
  const promptId = useId()
  const [text, setText] = useState('')
  const ready = matchesTyped(text, typeText) && !sending

  const handleSubmit = (e: FormEvent): void => {
    e.preventDefault()
    if (ready) onSendCode()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <p
        id={promptId}
        className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-[var(--cat-ink-2)]"
      >
        Type <span className="font-semibold text-[#E5484D]">{typeText}</span>
        <CopyButton text={typeText.trim()} label={copyLabel} iconOnly />
        to confirm.
      </p>
      <input
        aria-labelledby={promptId}
        value={text}
        onChange={e => setText(e.target.value)}
        autoComplete="off"
        autoFocus
        disabled={sending}
        placeholder={typeText}
        className="h-9 w-full rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[13px] text-[var(--cat-ink)] outline-none focus:border-[#E5484D]"
      />
      {error && (
        <p role="alert" className="text-xs font-medium text-[#E5484D]">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!ready}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#E5484D] px-4 text-[13px] font-semibold text-white transition hover:bg-[#d13b40] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
          Email me a code
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={sending}
          className="inline-flex h-9 items-center rounded-md border border-[var(--cat-border)] px-4 text-[13px] font-medium text-[var(--cat-ink)] transition hover:bg-[var(--cat-hover)] disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
