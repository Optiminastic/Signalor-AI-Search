import Link from 'next/link'

import { AdLink } from '@/features/site/components/analytics/ad-link'
import { SignalorMark } from '@/components/SignalorMark'
import { LandingNavMenu } from '@/features/landing/components/LandingNavMenu'
import {
  HOME_CONTAINER,
  HOME_HEADER_OUTLINE,
  HOME_HEADER_PRIMARY,
} from '@/features/site/components/home/home-styles'
import { ThemeToggle } from '@/features/site/components/home/ThemeToggle'
import { cn } from '@/lib/utils'

/** Logo left, the product menu centred, sign-in and the main action right. */
export function HomeHeader(): JSX.Element {
  return (
    <header className="border-border bg-background/80 sticky top-0 z-40 border-b backdrop-blur-md">
      <nav
        aria-label="Main"
        className={`${HOME_CONTAINER} flex h-16 items-center justify-between gap-4`}
      >
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <SignalorMark className="text-primary-ink h-6 w-6" />
          <span className="text-foreground text-[17px] font-semibold tracking-tight">
            signalor.ai
          </span>
        </Link>
        <LandingNavMenu />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/sign-in" className={cn(HOME_HEADER_OUTLINE, 'hidden sm:inline-flex')}>
            Log in
          </Link>
          <AdLink href="/sign-up" className={HOME_HEADER_PRIMARY}>
            Try for free
          </AdLink>
        </div>
      </nav>
    </header>
  )
}
