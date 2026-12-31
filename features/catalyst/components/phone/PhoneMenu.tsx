'use client'

import { IconLogout, IconMoonFilled, IconSunFilled } from '@tabler/icons-react'
import { useQueryClient } from '@tanstack/react-query'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { useCatalystTheme } from '@/features/catalyst/components/CatalystThemeProvider'
import { NavSection } from '@/features/catalyst/components/NavSection'
import { PhoneMenuRow } from '@/features/catalyst/components/phone/PhoneMenuRow'
import { PhoneSidebar } from '@/features/catalyst/components/phone/PhoneSidebar'
import { SidebarUser } from '@/features/catalyst/components/SidebarUser'
import { WorkspaceSwitcher } from '@/features/catalyst/components/WorkspaceSwitcher'
import { DESKTOP_PAGES, PHONE_PAGES } from '@/features/catalyst/phone-pages'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useIsPlatformViewer } from '@/hooks/usePlatformViewer'
import { signOut } from '@/lib/auth-client'
import { clearClientSession } from '@/lib/clearClientSession'
import { routes } from '@/lib/routes'

const FOOTER_ROW =
  'flex h-[42px] w-full items-center gap-3 rounded-lg px-2.5 text-[15px] font-medium text-[var(--cat-ink-2)] active:bg-[var(--cat-hover)]'

function useSignOut(): () => Promise<void> {
  const router = useRouter()
  const queryClient = useQueryClient()
  return async () => {
    await signOut().catch(() => {})
    clearClientSession(queryClient)
    router.push(routes.signIn)
  }
}

/** Closes the menu once another page or brand has opened. */
function useCloseOnMove(onClose: () => void): void {
  const pathname = usePathname()
  const latest = useRef(onClose)
  useEffect(() => {
    latest.current = onClose
  })
  useEffect(() => latest.current(), [pathname])
}

function Footer(): JSX.Element {
  const { dark, toggle } = useCatalystTheme()
  const leave = useSignOut()
  return (
    <div className="mt-auto pt-4">
      <button type="button" onClick={toggle} className={FOOTER_ROW}>
        {dark ? <IconSunFilled size={19} aria-hidden /> : <IconMoonFilled size={19} aria-hidden />}
        {dark ? 'Light mode' : 'Dark mode'}
      </button>
      <button type="button" onClick={leave} className={FOOTER_ROW}>
        <IconLogout size={19} aria-hidden />
        Sign out
      </button>
      <SidebarUser />
    </div>
  )
}

interface PhoneMenuProps {
  open: boolean
  onClose: () => void
}

/** The website's sidebar for a phone: what opens here, and what to open on a desktop. */
export function PhoneMenu({ open, onClose }: PhoneMenuProps): JSX.Element {
  const brandPath = useBrandPath()
  const isViewer = useIsPlatformViewer()
  useCloseOnMove(onClose)
  return (
    <PhoneSidebar open={open} title="Menu" onClose={onClose}>
      {!isViewer && <WorkspaceSwitcher />}
      <nav aria-label="Pages" className="mt-4 px-px">
        <NavSection collapsed={false}>
          {PHONE_PAGES.map(page => (
            <PhoneMenuRow
              key={page.label}
              page={page}
              href={brandPath(page.path)}
              // The menu button is only on the dashboard; the other pages have a back arrow.
              active={page.view === 'dashboard'}
              onOpen={onClose}
            />
          ))}
        </NavSection>
        <NavSection label="On desktop" collapsed={false}>
          {DESKTOP_PAGES.map(page => (
            <PhoneMenuRow
              key={page.label}
              page={page}
              href={brandPath(page.path)}
              onOpen={onClose}
            />
          ))}
        </NavSection>
      </nav>
      <Footer />
    </PhoneSidebar>
  )
}
