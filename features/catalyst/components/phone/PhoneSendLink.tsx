'use client'

import { useState } from 'react'

import { ShareLine } from '@/lib/icons'

/** The phone's own share menu (mail, WhatsApp...), or a copied link where there is none. */
async function sendLink(url: string): Promise<string> {
  if (navigator.share) {
    // Closing the share menu without choosing is not an error, so there is nothing to say.
    await navigator.share({ title: 'Signalor', url }).catch(() => undefined)
    return ''
  }
  return navigator.clipboard.writeText(url).then(
    () => 'Link copied. Open it on your desktop.',
    () => `Open this on your desktop: ${url}`,
  )
}

/** Sends a page's link to a desktop. `hint` stands under the button until there is news. */
export function PhoneSendLink({ href, hint = '' }: { href: string; hint?: string }): JSX.Element {
  const [note, setNote] = useState('')
  const send = async (): Promise<void> =>
    setNote(await sendLink(`${window.location.origin}${href}`))
  return (
    <>
      <button
        type="button"
        onClick={send}
        className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#c13b2f] text-[16px] font-semibold text-white active:bg-[#a83328]"
      >
        <ShareLine size={18} aria-hidden />
        Send me the link
      </button>
      <p role="status" className="min-h-6 pt-3 text-center text-[14px] break-words opacity-70">
        {note || hint}
      </p>
    </>
  )
}
