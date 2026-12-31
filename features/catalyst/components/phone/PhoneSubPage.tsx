'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

import { PHONE_TOP } from '@/features/catalyst/components/phone/PhoneFrame'
import { ViewAsBanner } from '@/features/catalyst/components/platform/ViewAsBanner'
import { useBrandPath } from '@/hooks/useBrandPath'
import { ChevronLeft } from '@/lib/icons'

interface PhoneSubPageProps {
  title: string
  /** The one line that sums the page up. */
  note?: string
  children: ReactNode
}

/** A page opened from the phone dashboard: back arrow, large title, then its content. */
export function PhoneSubPage({ title, note, children }: PhoneSubPageProps): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <main className={PHONE_TOP.className} style={PHONE_TOP.style}>
      <header className="px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-4">
        <Link
          href={brandPath()}
          aria-label="Back to the dashboard"
          className="-ml-3 grid size-11 place-items-center"
        >
          <ChevronLeft size={24} strokeWidth={2} aria-hidden />
        </Link>
        <h1 className="text-[30px] leading-tight font-bold tracking-[-0.03em]">{title}</h1>
        {note && <p className="mt-1 text-[15px] text-[var(--cat-ink-2)]">{note}</p>}
      </header>
      <div className="px-3.5 empty:hidden">
        <ViewAsBanner />
      </div>
      {children}
    </main>
  )
}
