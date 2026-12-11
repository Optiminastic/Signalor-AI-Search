'use client'

import { Check, Copy } from 'lucide-react'
import { useState, type ReactNode } from 'react'

/** The request's private link. It's shown once: we only keep a scrambled copy. */
export function ShareResult({
  link,
  emailed,
}: {
  link: string
  emailed?: boolean | null
}): ReactNode {
  const [copied, setCopied] = useState(false)
  return (
    <div className="bg-success-soft space-y-2 rounded-[18px] px-4 py-3 text-[13px]">
      <p className="text-ink font-medium">
        {emailed === true
          ? 'Request emailed to the vendor. You can also copy the link:'
          : emailed === false
            ? "The email couldn't be sent. Copy the link and send it yourself:"
            : 'Copy the link and send it to the vendor:'}
      </p>
      <div className="flex items-center gap-2">
        <input
          readOnly
          value={link}
          className="field min-w-0 flex-1 font-mono text-[12px]"
          aria-label="Private link"
        />
        <button
          type="button"
          className="btn btn-sm"
          onClick={async () => {
            await navigator.clipboard.writeText(link)
            setCopied(true)
          }}
        >
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <p className="text-ink-2 text-[12px]">
        Save it now: it won&apos;t be shown again. If it&apos;s lost, use &ldquo;New link&rdquo; on
        the request (the old one stops working).
      </p>
    </div>
  )
}
