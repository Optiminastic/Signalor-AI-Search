'use client'

import { useState } from 'react'

import { Check, Copy } from '@/lib/icons'

const SHOWN_MS = 1600

interface CopyReplyProps {
  text: string
}

/** Copies a reply's text; quiet until the reply is hovered or the button is focused. */
export function CopyReply({ text }: CopyReplyProps): JSX.Element {
  const [copied, setCopied] = useState(false)

  function copy(): void {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), SHOWN_MS)
    })
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? 'Copied' : 'Copy reply'}
      className="mt-1.5 grid size-7 place-items-center rounded-md text-[var(--cat-ink-3)] opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
    >
      {copied ? <Check size={14} strokeWidth={2.2} /> : <Copy size={14} strokeWidth={1.9} />}
    </button>
  )
}
