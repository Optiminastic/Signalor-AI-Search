import Link from 'next/link'
import type { ReactNode } from 'react'

/** An in-page link to another Backlinks view, styled so it reads as clickable. */
export function NavLink({ href, children }: { href: string; children: ReactNode }): JSX.Element {
  return (
    <Link
      href={href}
      scroll={false}
      className="font-medium text-[var(--cat-ink)] underline decoration-[var(--cat-card-border)] underline-offset-[3px] transition-colors hover:decoration-[var(--cat-ink)]"
    >
      {children}
    </Link>
  )
}

/** A link to the page itself, on its own site, in a new tab. */
export function ExternalUrl({ url, children }: { url: string; children: ReactNode }): JSX.Element {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="text-[12px] break-all text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)] hover:underline"
    >
      {children}
    </a>
  )
}
