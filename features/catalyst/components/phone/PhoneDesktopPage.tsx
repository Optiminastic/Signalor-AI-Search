'use client'

import { usePathname } from 'next/navigation'

import { LockedCard } from '@/features/catalyst/components/access/LockedCard'
import { useAccess } from '@/features/catalyst/components/access/useAccess'
import { PhoneOnDesktop } from '@/features/catalyst/components/phone/PhoneOnDesktop'
import { PhonePanel } from '@/features/catalyst/components/phone/PhonePanel'
import { PhoneSubPage } from '@/features/catalyst/components/phone/PhoneSubPage'
import { desktopPage } from '@/features/catalyst/phone-pages'

/** A page without a phone version: locked without a plan, else a way to open it on a desktop. */
export function PhoneDesktopPage(): JSX.Element {
  const pathname = usePathname()
  const page = desktopPage(pathname)
  const locked = useAccess(page.section ?? '') === 'locked'
  return (
    <PhoneSubPage title={page.label}>
      {locked ? (
        <div className="mx-3.5 [&_button]:h-11">
          <LockedCard label={page.label} />
        </div>
      ) : (
        <PhonePanel>
          <div className="py-5">
            <PhoneOnDesktop href={pathname} />
          </div>
        </PhonePanel>
      )}
    </PhoneSubPage>
  )
}
