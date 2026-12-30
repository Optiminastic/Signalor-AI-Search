import Link from 'next/link'

import { SignalorMark } from '@/components/SignalorMark'
import { FooterEmail } from '@/features/site/components/footer-email'
import { HOME_MEDIA } from '@/features/site/components/home/home-media'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { LoopVideo } from '@/features/site/components/home/LoopVideo'
import { MotionToggle } from '@/features/site/components/home/MotionToggle'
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
        <span className="text-foreground text-[17px] font-semibold tracking-tight">
          signalor.ai
        </span>
      </Link>
      <p className="text-muted-foreground mt-3 text-[13.5px] leading-relaxed">
        Score, track and improve how ChatGPT, Claude, Gemini and Perplexity cite your brand.
      </p>
      <FooterEmail />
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

/**
 * "signalor.ai" with the lake clip playing inside the letters only. The clip sits
 * under a layer of page colour with the word cut out by a blend: on white, black
 * letters + `lighten` let the video through only where the letters are; in dark
 * mode, white letters + `darken` do the same, and the canvas colour stays exact.
 * Decorative.
 */
function VideoWordmark(): JSX.Element {
  return (
    <div className={`${HOME_CONTAINER} pb-6`}>
      <div className="relative isolate overflow-hidden">
        <LoopVideo media={HOME_MEDIA.footer} className="object-[50%_55%] dark:contrast-[0.9]" />
        <p
          aria-hidden
          className="relative bg-[var(--home-canvas)] text-center text-[clamp(4rem,17vw,15rem)] leading-[0.95] font-black tracking-tighter text-black mix-blend-lighten select-none dark:text-white dark:mix-blend-darken"
        >
          signalor.ai
        </p>
        <MotionToggle />
      </div>
    </div>
  )
}

/** Brand and socials, four link columns, copyright and legal links, then the video wordmark. */
export function SiteFooter(): JSX.Element {
  return (
    <footer className="border-border border-t">
      <div className={`${HOME_CONTAINER} py-14`}>
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
          <Brand />
          <LinkColumns />
        </div>
        <div className="border-border text-muted-foreground mt-12 flex flex-col gap-3 border-t pt-6 text-[13px] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} signalor.ai. All rights reserved.</p>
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
      <VideoWordmark />
    </footer>
  )
}
