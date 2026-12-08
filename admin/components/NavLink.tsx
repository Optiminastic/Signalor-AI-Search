'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

export function NavLink({ href, children }: { href: string; children: ReactNode }): ReactNode {
  const path = usePathname()
  const active = href === '/' ? path === '/' : path.startsWith(href)
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`flex shrink-0 items-center gap-2.5 rounded-full px-3 py-2 text-[14px] whitespace-nowrap transition-colors ${
        active ? 'bg-grass font-medium text-ink shadow-[var(--shadow-pressed)]' : 'font-normal text-ink-2 hover:bg-mist hover:text-ink'
      }`}
    >
      {children}
    </Link>
  )
}
