'use client'

import { useState } from 'react'

import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import { Check, Copy } from '@/lib/icons'

const COPIED_MS = 2000

interface CopyButtonProps {
  text: string
  label: string
}

/** Copies `text` and confirms for a moment. */
export function CopyButton({ text, label }: CopyButtonProps): JSX.Element {
  const [copied, setCopied] = useState(false)
  const copy = (): void => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), COPIED_MS)
    })
  }
  return (
    <button type="button" onClick={copy} className={`${PLAN_OUTLINE_BUTTON} h-8 text-[12.5px]`}>
      {copied ? <Check size={14} strokeWidth={2.2} /> : <Copy size={14} strokeWidth={2} />}
      {copied ? 'Copied' : label}
    </button>
  )
}
