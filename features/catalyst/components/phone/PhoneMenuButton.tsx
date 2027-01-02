'use client'

import { useState } from 'react'

import { PhoneMenu } from '@/features/catalyst/components/phone/PhoneMenu'
import { Menu } from '@/lib/icons'

/** The menu button at the top right of every phone page, with the menu it opens. */
export function PhoneMenuButton(): JSX.Element {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        onClick={() => setOpen(true)}
        className="-mr-3.5 grid size-11 shrink-0 place-items-center"
      >
        <Menu size={24} strokeWidth={1.8} aria-hidden />
      </button>
      <PhoneMenu open={open} onClose={() => setOpen(false)} />
    </>
  )
}
