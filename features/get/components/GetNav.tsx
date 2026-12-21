import Link from 'next/link'

import { SignalorMark } from '@/components/SignalorMark'

import { GET_NAV_LINKS, GET_PRICING_HREF } from '../constants'

import { GetButton } from './GetButton'

const NAV_LINK_CLASS =
  'rounded-md px-2 py-1 text-[13px] text-foreground/80 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground'

export function GetNav(): JSX.Element {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between px-5 sm:px-8">
      <Link
        href="/get"
        aria-label="signalor.ai home"
        className="text-foreground flex items-center gap-2"
      >
        <SignalorMark className="text-primary-ink h-[26px] w-[26px]" />
        <span className="text-[17px] font-medium tracking-tight">signalor.ai</span>
      </Link>

      <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
        {GET_NAV_LINKS.map(link => (
          <Link key={link.href} href={link.href} className={NAV_LINK_CLASS}>
            {link.label}
          </Link>
        ))}
      </nav>

      <GetButton href={GET_PRICING_HREF} variant="soft">
        Get started
      </GetButton>
    </header>
  )
}
