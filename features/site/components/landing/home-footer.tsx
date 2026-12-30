import Link from 'next/link'

import { ExternalLink, Github, Linkedin, Twitter } from '@/features/site/components/icons'
import { GridCornerHandles, GridHandle } from '@/features/site/components/landing/home-grid'
import { HomeFooterRecentPosts } from '@/features/site/components/landing/home-footer-recent-posts'
import LogoComp from '@/features/site/components/LogoComp'
import { FooterEmail } from '@/features/site/components/footer-email'
import { MailLink } from '@/features/site/components/mail-link'

export type FooterLink = {
  href: string
  label: string
  external?: boolean
  /** Renders as a MailLink to this user instead of a route link. */
  mailUser?: string
  mailSubject?: string
}

export type FooterColumn = {
  title: string
  links: FooterLink[]
  withRecentPosts?: boolean
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Platform',
    links: [
      { href: '/sign-up', label: 'Get started' },
      { href: '/pricing', label: 'Pricing' },
      { href: '/integration', label: 'Integrations' },
      { href: '/prompt-tracking', label: 'Prompt tracking' },
      { href: '/ai-visibility', label: 'AI visibility' },
      { href: '/recommendations', label: 'Recommendations' },
      { href: '/creators-program', label: 'Creators program' },
    ],
  },
  {
    title: 'Solutions',
    links: [
      { href: '/solutions/competitive-lens', label: 'Agencies' },
      { href: '/solutions/visibility', label: 'Brands' },
      { href: '/solutions/fix-playbook', label: 'SEO & growth teams' },
      { href: '/solutions/ecommerce', label: 'Ecommerce' },
      {
        href: '#contact-sales',
        label: 'Contact sales',
        external: true,
        mailUser: 'hello',
        mailSubject: 'Sales inquiry',
      },
    ],
  },
  {
    title: 'Free tools',
    links: [
      { href: '/tools', label: 'All free tools' },
      { href: '/tools/url-analyzer', label: 'URL analyzer' },
      { href: '/tools/ai-crawler-checker', label: 'AI crawler checker' },
      { href: '/tools/llms-txt-generator', label: 'llms.txt generator' },
      { href: '/tools/sitemap-generator', label: 'Sitemap generator' },
      { href: '/tools/ai-prompt-generator', label: 'AI prompt generator' },
      { href: '/tools/competitors-analysis', label: 'Competitors analysis' },
      { href: '/tools/schema-validator', label: 'Schema validator' },
      { href: '/tools/domain-rating', label: 'Domain rating' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { href: '/blog', label: 'Blog' },
      { href: '/guides', label: 'Guides' },
      { href: '/videos', label: 'Videos' },
      { href: '/docs', label: 'Docs' },
      { href: '/help', label: 'Help center' },
      { href: '/changelog', label: 'Changelog' },
    ],
  },
]

/** Second footer row: company, guides, audiences, integrations and the latest posts. */
export const FOOTER_MORE_COLUMNS: FooterColumn[] = [
  {
    title: 'Company',
    links: [
      { href: '/about-us', label: 'About' },
      { href: '/careers', label: 'Careers' },
      { href: '/community', label: 'Community' },
      { href: '/contact', label: 'Contact' },
      { href: '/security', label: 'Security' },
      { href: '/creators-program', label: 'Creators program' },
    ],
  },
  {
    title: 'Guides',
    links: [
      { href: '/guides/best-geo-platforms-enterprise', label: 'Best GEO platforms for enterprise' },
      { href: '/guides/monitor-brand-mentions-ai-search', label: 'Monitor brand mentions in AI' },
      { href: '/guides', label: 'All guides' },
    ],
  },
  {
    title: 'AI trackers',
    links: [
      { href: '/ai-visibility-tracker/chatgpt', label: 'ChatGPT' },
      { href: '/ai-visibility-tracker/google-ai-mode', label: 'Google AI Mode' },
      { href: '/ai-visibility-tracker/google-ai-overviews', label: 'Google AI Overviews' },
      { href: '/ai-visibility-tracker/perplexity', label: 'Perplexity' },
      { href: '/ai-visibility-tracker/gemini', label: 'Gemini' },
      { href: '/ai-visibility-tracker/claude', label: 'Claude' },
    ],
  },
  {
    title: "Who it's for",
    links: [
      { href: '/for-brands', label: 'Brands' },
      { href: '/for-agencies', label: 'Agencies' },
      { href: '/contact-sales', label: 'Enterprise' },
    ],
  },
  {
    title: 'Integrations',
    links: [
      { href: '/integration', label: 'Shopify' },
      { href: '/integration', label: 'WordPress' },
      { href: '/explorer', label: 'GEO explorer' },
      { href: '/site-map', label: 'Site map' },
    ],
  },
  {
    title: 'From the blog',
    links: [{ href: '/blog', label: 'All posts' }],
    withRecentPosts: true,
  },
]

export const SOCIAL_LINKS = [
  { href: 'https://x.com/SignalorAI', label: 'X (Twitter)', icon: Twitter },
  { href: 'https://www.linkedin.com/in/signalorai/', label: 'LinkedIn', icon: Linkedin },
  { href: 'https://github.com/signalorai', label: 'GitHub', icon: Github },
] as const

export const LEGAL_LINKS = [
  { href: '/policy', label: 'Privacy policy' },
  { href: '/terms', label: 'Terms of service' },
  { href: '/about-us', label: 'About' },
] as const

export function FooterLinkRow({
  href,
  label,
  external,
  mailUser,
  mailSubject,
}: FooterLink): JSX.Element {
  const className =
    'inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground'
  if (mailUser) {
    return (
      <MailLink
        user={mailUser}
        subject={mailSubject}
        className={className}
        target="_blank"
        rel="noreferrer"
      >
        {label}
        {external ? <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden /> : null}
      </MailLink>
    )
  }
  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  )
}

function FooterBrandCell(): JSX.Element {
  return (
    <div className="px-6 py-10 sm:px-8 lg:py-12">
      <Link href="/" className="inline-block">
        <LogoComp compact size={30} />
      </Link>
      <p className="text-muted-foreground mt-4 max-w-xs text-sm leading-relaxed">
        The AI visibility platform to monitor, score, and grow how generative search cites your
        brand.
      </p>
      <FooterEmail />
      <ul className="mt-6 flex items-center gap-2">
        {SOCIAL_LINKS.map(({ href, label, icon: Icon }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              className="bg-card text-muted-foreground ring-border hover:text-foreground hover:ring-foreground/20 flex h-8 w-8 items-center justify-center rounded-md shadow-sm ring-1 shadow-black/5 transition-colors"
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function FooterLegalBar(): JSX.Element {
  return (
    <div className="border-border relative border-t">
      <GridCornerHandles top />
      <div className="flex flex-col gap-4 px-6 py-6 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <nav
          aria-label="Legal"
          className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-medium"
        >
          {LEGAL_LINKS.map((link, index) => (
            <span key={link.href} className="flex items-center gap-2">
              {index > 0 ? <span aria-hidden>·</span> : null}
              <Link href={link.href} className="hover:text-foreground transition-colors">
                {link.label}
              </Link>
            </span>
          ))}
          <span aria-hidden>·</span>
          <MailLink user="hello" className="hover:text-foreground transition-colors">
            Contact us
          </MailLink>
          <span aria-hidden>·</span>
          <MailLink
            user="hello"
            subject="Press inquiry"
            className="hover:text-foreground transition-colors"
          >
            Press
          </MailLink>
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://status.signalor.ai/"
            target="_blank"
            rel="noreferrer"
            className="bg-card text-foreground ring-border hover:ring-foreground/20 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-medium shadow-sm ring-1 shadow-black/5 transition-colors"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span
                aria-hidden
                className="bg-success/50 absolute inline-flex h-full w-full rounded-full [animation-duration:2.5s] motion-safe:animate-ping"
              />
              <span className="bg-success relative inline-flex h-2 w-2 rounded-full" />
            </span>
            All systems online
          </a>
          <p className="text-muted-foreground text-[12px]">
            © {new Date().getFullYear()} signalor.ai. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}

interface FooterColumnCellProps {
  column: FooterColumn
}

function FooterColumnCell({ column }: FooterColumnCellProps): React.JSX.Element {
  return (
    <nav
      aria-label={column.title}
      className="border-border relative min-w-0 border-t px-6 py-8 sm:px-8 lg:border-l lg:py-10"
    >
      <GridHandle className="-top-[3.5px] -left-[3.5px] hidden lg:block" />
      <p className="text-foreground text-[13px] font-semibold">{column.title}</p>
      <ul className="mt-4 space-y-2.5">
        {column.links.map(link => (
          <li key={`${link.href}-${link.label}`}>
            <FooterLinkRow {...link} />
          </li>
        ))}
        {column.withRecentPosts ? <HomeFooterRecentPosts /> : null}
      </ul>
    </nav>
  )
}

export function HomeFooter(): React.JSX.Element {
  return (
    <footer className="border-border border-t">
      <div className="border-border relative mx-auto max-w-6xl border-x">
        <GridCornerHandles top />
        <div className="grid grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <FooterBrandCell />
          </div>
          {FOOTER_COLUMNS.map(column => (
            <FooterColumnCell key={column.title} column={column} />
          ))}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-6">
          {FOOTER_MORE_COLUMNS.map(column => (
            <FooterColumnCell key={column.title} column={column} />
          ))}
        </div>
        <FooterLegalBar />
        <div aria-hidden className="border-border overflow-hidden border-t px-6">
          <p className="from-foreground/[0.08] to-foreground/[0.01] -mb-[0.18em] bg-gradient-to-b bg-clip-text text-center font-sans text-[clamp(72px,13vw,164px)] leading-none font-bold tracking-tighter text-transparent select-none">
            signalor.ai
          </p>
        </div>
      </div>
    </footer>
  )
}
