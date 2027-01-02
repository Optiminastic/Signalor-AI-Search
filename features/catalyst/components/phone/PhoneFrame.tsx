import type { CSSProperties, ReactNode } from 'react'

import { PreviewBanner } from '@/features/catalyst/components/access/PreviewBanner'
import { PhoneHeader } from '@/features/catalyst/components/phone/PhoneHeader'
import { ViewAsBanner } from '@/features/catalyst/components/platform/ViewAsBanner'

/** Every phone page: a soft red top, then the page scrolls like any website. */
export const PHONE_TOP: { className: string; style: CSSProperties } = {
  className:
    'relative min-h-dvh overflow-x-clip bg-[var(--cat-canvas)] pb-[max(1.5rem,env(safe-area-inset-bottom))] font-sans text-[var(--cat-ink)]',
  style: {
    backgroundImage:
      'linear-gradient(color-mix(in oklab, var(--primary) 18%, var(--cat-canvas)), var(--cat-canvas) 300px)',
  },
}

interface PhoneFrameProps {
  note?: string
  children: ReactNode
}

/** The phone dashboard's frame: the brand and the menu on top. */
export function PhoneFrame({ note, children }: PhoneFrameProps): JSX.Element {
  return (
    <main className={PHONE_TOP.className} style={PHONE_TOP.style}>
      <PhoneHeader note={note} />
      <div className="px-3.5 empty:hidden">
        <ViewAsBanner />
        <PreviewBanner />
      </div>
      {children}
    </main>
  )
}
