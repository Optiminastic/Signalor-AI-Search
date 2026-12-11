import Link from 'next/link'

import { SignalorMark } from '@/components/SignalorMark'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import {
  FOOTER_COLUMNS,
  FooterLinkRow,
  LEGAL_LINKS,
  SOCIAL_LINKS,
} from '@/features/site/components/landing/home-footer'

function Brand(): JSX.Element {
  return (
    <div className="max-w-xs">
      <Link href="/" className="flex items-center gap-2">
        <SignalorMark className="text-primary-ink h-6 w-6" />
        <span className="text-foreground text-[17px] font-semibold tracking-tight">SignalorAI</span>
      </Link>
      <p className="text-muted-foreground mt-3 text-[13.5px] leading-relaxed">
        Score, track and improve how ChatGPT, Claude, Gemini and Perplexity cite your brand.
      </p>
      <ul className="mt-5 flex gap-1">
        {SOCIAL_LINKS.map(social => (
          <li key={social.href}>
            <a
              href={social.href}
              target="_blank"
              rel="noreferrer"
              aria-label={social.label}
              className="text-muted-foreground hover:text-foreground hover:bg-muted inline-flex size-9 items-center justify-center rounded-md transition-colors"
            >
              <social.icon className="size-[18px]" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function LinkColumns(): JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
      {FOOTER_COLUMNS.map(column => (
        <nav key={column.title} aria-label={column.title}>
          <p className="text-foreground text-[13px] font-semibold">{column.title}</p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {column.links.map(link => (
              <li key={link.label}>
                <FooterLinkRow {...link} />
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
  )
}

/** Brand and socials, four link columns, then copyright and legal links. */
export function SiteFooter(): JSX.Element {
  return (
    <footer className="border-border border-t">
      <div className={`${HOME_CONTAINER} py-14`}>
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
          <Brand />
          <LinkColumns />
        </div>
        <div className="border-border text-muted-foreground mt-12 flex flex-col gap-3 border-t pt-6 text-[13px] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SignalorAI. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL_LINKS.map(link => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-foreground transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p
        aria-hidden
        className="text-foreground/[0.06] -mb-[0.18em] overflow-hidden text-center text-[clamp(4.5rem,19vw,17rem)] leading-none font-semibold tracking-tighter select-none"
      >
        signalor.ai
      </p>
    </footer>
  )
}
