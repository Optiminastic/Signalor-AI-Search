'use client'

import { useState } from 'react'

import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import { Check, Copy } from '@/lib/icons'

const COPIED_MS = 2000

const ICON_ONLY_BUTTON =
  'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[var(--cat-border)] text-[var(--cat-ink-2)] transition hover:bg-[var(--cat-hover)]'

interface CopyButtonProps {
  text: string
  /** The button's text, or its accessible name when `iconOnly`. */
  label: string
  /** A small square icon button for use inline next to the text being copied. */
  iconOnly?: boolean
}

/** Copies `text` and confirms for a moment. */
export function CopyButton({ text, label, iconOnly = false }: CopyButtonProps): JSX.Element {
  const [copied, setCopied] = useState(false)
  const copy = (): void => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), COPIED_MS)
    })
  }
  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Copied' : label}
        title={copied ? 'Copied' : label}
        className={ICON_ONLY_BUTTON}
      >
        {copied ? <Check size={13} strokeWidth={2.4} /> : <Copy size={13} strokeWidth={2} />}
      </button>
    )
  }
  return (
    <button type="button" onClick={copy} className={`${PLAN_OUTLINE_BUTTON} h-8 text-[12.5px]`}>
      {copied ? <Check size={14} strokeWidth={2.2} /> : <Copy size={14} strokeWidth={2} />}
      {copied ? 'Copied' : label}
    </button>
  )
}
