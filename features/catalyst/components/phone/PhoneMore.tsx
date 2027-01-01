import Link from 'next/link'

import { ChevronRight } from '@/lib/icons'

interface PhoneMoreProps {
  href: string
  /** For screen readers: the short text alone doesn't say what it is about. */
  label: string
  children: string
}

/** The link to the page behind a number. */
export function PhoneMore({ href, label, children }: PhoneMoreProps): JSX.Element {
  return (
    <Link
      href={href}
      aria-label={label}
      className="text-primary-ink inline-flex h-11 items-center gap-0.5 text-[15px] font-semibold"
    >
      {children}
      <ChevronRight size={16} strokeWidth={2.4} aria-hidden />
    </Link>
  )
}
