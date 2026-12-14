import Link from 'next/link'
import type { ReactNode } from 'react'

import { ArrowUpRight } from '@/lib/icons'

/** An in-page link to another Backlinks view: link-blue, like a clickable number in Semrush. */
export function NavLink({ href, children }: { href: string; children: ReactNode }): JSX.Element {
  return (
    <Link
      href={href}
      scroll={false}
      className="font-sans font-medium text-[#2563EB] tabular-nums underline-offset-[3px] hover:underline dark:text-[#60A5FA]"
    >
      {children}
    </Link>
  )
}

/** A small arrow that opens the page itself, on its own site, in a new tab. */
export function OpenLink({ url, label }: { url: string; label: string }): JSX.Element {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      aria-label={`Open ${label} in a new tab`}
      title={url}
      className="inline-flex shrink-0 rounded-sm p-0.5 text-[var(--cat-ink-3)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
    >
      <ArrowUpRight size={14} strokeWidth={2.2} />
    </a>
  )
}
