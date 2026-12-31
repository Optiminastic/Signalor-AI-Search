'use client'

import { useState } from 'react'

import { Monitor, ShareLine } from '@/lib/icons'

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

/** For a page made for a bigger screen: says so, and sends its link to a desktop. */
export function PhoneOnDesktop({ href }: { href: string }): JSX.Element {
  const [note, setNote] = useState('')
  const send = async (): Promise<void> =>
    setNote(await sendLink(`${window.location.origin}${href}`))
  return (
    <div className="pt-2 text-center">
      <span className="mx-auto grid size-[74px] place-items-center rounded-3xl bg-[#fbe0db]">
        <Monitor size={34} strokeWidth={1.7} className="text-[#c13b2f]" aria-hidden />
      </span>
      <p className="mt-4 text-[22px] font-semibold tracking-tight">Open this on desktop</p>
      <p className="mx-auto mt-2 max-w-[300px] text-[15.5px] leading-relaxed opacity-70">
        This page needs a bigger screen. Send yourself the link and sign in there.
      </p>
      <button
        type="button"
        onClick={send}
        className="mt-6 flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#c13b2f] text-[16px] font-semibold text-white active:bg-[#a83328]"
      >
        <ShareLine size={18} aria-hidden />
        Send me the link
      </button>
      <p role="status" className="min-h-6 pt-3 text-[14px] break-words opacity-70">
        {note}
      </p>
    </div>
  )
}
