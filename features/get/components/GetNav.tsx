'use client'

import { SignalorMark } from '@/components/SignalorMark'
import { ThemeSwitch } from '@/features/catalyst/components/ThemeSwitch'
import { LandingNavMenu } from '@/features/landing/components/LandingNavMenu'
import { AdLink } from '@/features/site/components/analytics/ad-link'
import { useHomeTheme } from '@/features/site/components/home/home-theme'
import { cn } from '@/lib/utils'

import { GET_CONTROL_SIZE, GET_OUTLINE_BUTTON, GET_PRIMARY_BUTTON } from '../button-styles'
import { GET_SIGN_IN_HREF, GET_SIGN_UP_HREF } from '../constants'
import { useScrolled } from '../hooks/useScrolled'

import { ButtonBeam } from './ButtonBeam'

/** Log in for customers, the main action for everyone else. */
function AccountLinks(): JSX.Element {
  return (
    <>
      <AdLink
        href={GET_SIGN_IN_HREF}
        className={cn(GET_OUTLINE_BUTTON, GET_CONTROL_SIZE, 'hidden sm:inline-flex')}
      >
        Log in
      </AdLink>
      <ButtonBeam>
        <AdLink href={GET_SIGN_UP_HREF} className={cn(GET_PRIMARY_BUTTON, GET_CONTROL_SIZE)}>
          Get started
        </AdLink>
      </ButtonBeam>
    </>
  )
}

/** The page's menu: as wide as the frame at the top, a floating bar after scrolling. */
export function GetNav(): JSX.Element {
  const scrolled = useScrolled()
  const { dark, toggle } = useHomeTheme()
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6">
      <div
        className={cn(
          'mx-auto flex h-14 items-center justify-between rounded-2xl border px-4 transition-[max-width,background-color,border-color] duration-300 motion-reduce:transition-none',
          scrolled
            ? 'border-border bg-card/90 max-w-[1000px] shadow-sm backdrop-blur-md'
            : 'max-w-[1240px] border-transparent sm:px-8',
        )}
      >
        <a href="#top" aria-label="Signalor.ai, back to top" className="flex items-center gap-2">
          <SignalorMark className="text-primary-ink size-6" />
          <span className="text-foreground text-[17px] font-semibold tracking-tight">
            Signalor.ai
          </span>
        </a>
        {/* The main site's menu. It needs a wide bar, so smaller screens leave it out. */}
        <nav aria-label="Main" className="hidden lg:block">
          <LandingNavMenu />
        </nav>
        <div className="flex items-center gap-2.5">
          <ThemeSwitch dark={dark} toggle={toggle} />
          <AccountLinks />
        </div>
      </div>
    </header>
  )
}
