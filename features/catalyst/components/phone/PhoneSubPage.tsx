'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

import { PreviewBanner } from '@/features/catalyst/components/access/PreviewBanner'
import { PHONE_TOP } from '@/features/catalyst/components/phone/PhoneFrame'
import { PhoneMenuButton } from '@/features/catalyst/components/phone/PhoneMenuButton'
import { ViewAsBanner } from '@/features/catalyst/components/platform/ViewAsBanner'
import type { PhoneTab } from '@/features/catalyst/phone-score'
import { useBrandPath } from '@/hooks/useBrandPath'
import { ChevronLeft } from '@/lib/icons'

interface PhoneSubPageProps {
  title: string
  /** The one line that sums the page up. */
  note?: string
  /** The dashboard tab it was opened from, when that isn't the first one. */
  tab?: PhoneTab
  children: ReactNode
}

/** A page opened from the phone dashboard: back arrow and menu, large title, then its content. */
export function PhoneSubPage({ title, note, tab, children }: PhoneSubPageProps): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <main className={PHONE_TOP.className} style={PHONE_TOP.style}>
      <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-4">
        <div className="flex items-center justify-between">
          <Link
            href={tab ? `${brandPath()}?show=${tab}` : brandPath()}
            aria-label="Back to the dashboard"
            className="-ml-[18px] grid size-11 place-items-center"
          >
            <ChevronLeft size={24} strokeWidth={2} aria-hidden />
          </Link>
          <PhoneMenuButton />
        </div>
        <h1 className="text-[30px] leading-tight font-bold tracking-[-0.03em]">{title}</h1>
        {note && <p className="mt-1 text-[15px] text-[var(--cat-ink-2)]">{note}</p>}
      </header>
      <div className="px-3.5 empty:hidden">
        <ViewAsBanner />
        <PreviewBanner />
      </div>
      {children}
    </main>
  )
}
