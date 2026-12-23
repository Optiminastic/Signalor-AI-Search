import type { ReactNode } from 'react'

import { HomeMotionScope } from '@/features/site/components/home/home-motion'
import { HomeThemeScope } from '@/features/site/components/home/home-theme'
import { HomeHeader } from '@/features/site/components/home/HomeHeader'
import { SiteFooter } from '@/features/site/components/home/SiteFooter'

/** The home page's header, theme, motion controls and footer around a landing page. */
export function LandingShell({ children }: { children: ReactNode }): JSX.Element {
  return (
    <HomeThemeScope>
      <HomeHeader />
      <HomeMotionScope>
        <main className="relative">{children}</main>
        <SiteFooter />
      </HomeMotionScope>
    </HomeThemeScope>
  )
}
