'use client'

import { useState } from 'react'

import { downloadInvoice } from '@/lib/api/payments'
import { Download } from '@/lib/icons'

function saveBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

/** Downloads one invoice PDF; says so in place when the server has none. */
export function InvoiceDownload({ email, id }: { email: string; id: string }): JSX.Element {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')
  const onClick = async (): Promise<void> => {
    setState('busy')
    try {
      saveBlob(await downloadInvoice(email, id), `signalor-invoice-${id}.pdf`)
      setState('idle')
    } catch {
      setState('failed')
    }
  }
  if (state === 'failed') {
    return <span className="text-[12px] text-[var(--cat-ink-3)]">Not available</span>
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state === 'busy'}
      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-2.5 text-[12px] font-medium text-[var(--cat-ink)] transition hover:bg-[var(--cat-hover)] disabled:opacity-60"
    >
      <Download className="h-3.5 w-3.5" />
      {state === 'busy' ? 'Preparing…' : 'Download'}
    </button>
  )
}
