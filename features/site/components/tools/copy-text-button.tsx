'use client'

import { useState } from 'react'

import { Check, Copy } from '@/features/site/components/icons'

interface CopyTextButtonProps {
  text: string
  label?: string
}

/** Secondary button that copies `text` and confirms for two seconds. */
export function CopyTextButton({ text, label = 'Copy' }: CopyTextButtonProps): React.JSX.Element {
  const [copied, setCopied] = useState(false)

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const Icon = copied ? Check : Copy
  return (
    <button
      type="button"
      onClick={copy}
      className="bg-card text-foreground ring-border hover:bg-muted/60 inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold shadow-sm ring-1 shadow-black/5 transition-colors"
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      <span aria-live="polite">{copied ? 'Copied' : label}</span>
    </button>
  )
}
