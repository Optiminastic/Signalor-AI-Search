import Link from 'next/link'
import type { ReactNode } from 'react'

import {
  ArrowRight,
  Building2,
  FileText,
  Mail,
  Tag,
  Users,
  Zap,
  type LucideIcon,
} from '@/features/site/components/icons'
import { MailLink } from '@/features/site/components/mail-link'

interface ContactRowProps {
  icon: LucideIcon
  title: string
  children: ReactNode
}

function ContactRow({ icon: Icon, title, children }: ContactRowProps): JSX.Element {
  return (
    <li className="flex items-center gap-4">
      <span className="bg-primary/8 grid h-12 w-12 shrink-0 place-content-center rounded-full">
        <Icon className="text-foreground h-5 w-5" strokeWidth={1.6} aria-hidden />
      </span>
      <div>
        <p className="text-foreground text-[15.5px] font-semibold tracking-tight">{title}</p>
        <div className="text-muted-foreground mt-0.5 text-[13px]">{children}</div>
      </div>
    </li>
  )
}

function ContactRows(): JSX.Element {
  return (
    <ul className="mt-7 space-y-3.5">
      <ContactRow icon={Zap} title="Enterprise plans & pricing">
        <Link href="/pricing" className="hover:text-foreground transition-colors">
          Custom plans built for your scale.
        </Link>
      </ContactRow>
      <ContactRow icon={Mail} title="Dedicated sales team">
        Reach us at{' '}
        <MailLink
          user="hello"
          subject="Sales inquiry"
          className="text-primary font-medium hover:underline"
        >
          {/* Split so the literal address never sits in the server HTML (see MailLink). */}
          {'hello'}
          {'@'}
          {'signalor.ai'}
        </MailLink>
      </ContactRow>
      <ContactRow icon={FileText} title="Build on Signalor.ai">
        <Link
          href="/api"
          className="hover:text-foreground group inline-flex items-center gap-2 transition-colors"
        >
          API &amp; MCP docs, dedicated support and more.
          <ArrowRight
            className="text-primary h-4 w-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </Link>
      </ContactRow>
    </ul>
  )
}

const AUDIENCES = [
  { icon: Building2, label: 'Agencies' },
  { icon: Tag, label: 'Brands' },
  { icon: Users, label: 'Enterprises' },
] as const

function TrustedBy(): JSX.Element {
  return (
    <div className="mt-9 max-w-[420px]">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-black/10" />
        <p className="text-muted-foreground text-[11px] font-medium tracking-[0.2em] uppercase">
          Trusted by forward-thinking teams
        </p>
        <span className="h-px flex-1 bg-black/10" />
      </div>
      <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
        {AUDIENCES.map(({ icon: Icon, label }) => (
          <li key={label} className="text-muted-foreground flex items-center gap-2 text-[15px]">
            <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
            {label}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ContactSalesIntro(): JSX.Element {
  return (
    <div>
      <p className="bg-primary/8 text-foreground inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13.5px] font-medium">
        <span className="bg-primary h-2 w-2 rounded-full" aria-hidden />
        Get in touch
      </p>
      <h1 className="site-hero-enter text-foreground mt-5 text-[40px] leading-[1] font-bold tracking-[-0.03em] sm:text-5xl lg:text-[56px]">
        Talk to our
        <br />
        <span className="text-[#d92d20]">sales team</span>
      </h1>
      <p className="text-muted-foreground mt-5 max-w-[460px] text-[16px] leading-relaxed">
        For larger brands and agencies with higher prompt volumes, multiple domains, or advanced
        support needs. Tell us what you need and we&apos;ll put together a plan.
      </p>
      <ContactRows />
      <TrustedBy />
    </div>
  )
}
