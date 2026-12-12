import Link from 'next/link'
import type { ReactNode } from 'react'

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
