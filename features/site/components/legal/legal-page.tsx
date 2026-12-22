import Link from 'next/link'
import type { ReactNode } from 'react'

import { SignalRings } from '@/features/site/components/ai-visibility-tracker/signal-rings'
import { PageBackdrop } from '@/features/site/components/contact-sales/page-backdrop'
import { GridCornerHandles } from '@/features/site/components/landing/home-grid'
import { LegalToc } from '@/features/site/components/legal/legal-toc'
import type { ExploreLink } from '@/features/site/components/tools/keep-exploring'
import { KeepExploring } from '@/features/site/components/tools/keep-exploring'

export interface LegalSection {
  id: string
  title: string
  body: ReactNode
}

interface LegalPageProps {
  title: string
  updated: string
  intro: ReactNode
  sections: LegalSection[]
  actions: Array<{ label: string; href: string }>
  related: ExploreLink[]
}

const ACTION =
  'ring-border bg-card text-foreground hover:bg-muted/50 inline-flex h-10 items-center rounded-md px-4 text-sm font-medium shadow-sm ring-1 transition'

/** A legal document inside the marketing rail: hero, index, numbered sections. */
export function LegalPage({
  title,
  updated,
  intro,
  sections,
  actions,
  related,
}: LegalPageProps): React.JSX.Element {
  return (
    <div className="relative">
      <PageBackdrop />
      <div className="border-border relative mx-auto max-w-6xl border-x">
        <GridCornerHandles top bottom />
        <section className="relative overflow-hidden px-6 pt-14 pb-12 md:pt-20 lg:px-12">
          <SignalRings className="text-primary/15 top-[-300px] left-1/2 h-[720px] w-[720px] -translate-x-1/2" />
          <div className="relative mx-auto max-w-3xl text-center">
            <div className="bg-card ring-border inline-flex items-center gap-2 rounded-full px-3 py-1 shadow-sm ring-1 shadow-black/5">
              <span className="bg-primary h-1.5 w-1.5 rounded-full" aria-hidden />
              <span className="text-foreground text-sm">Legal · Last updated {updated}</span>
            </div>
            <h1 className="site-hero-enter text-foreground mt-7 text-4xl font-semibold tracking-tight sm:text-5xl">
              {title}
            </h1>
            <div className="site-hero-enter-late text-muted-foreground mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-balance">
              {intro}
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {actions.map(action => (
                <Link key={action.href} href={action.href} className={ACTION}>
                  {action.label}
                </Link>
              ))}
            </div>
          </div>
        </section>
        <div className="border-border relative grid gap-10 border-t px-6 py-14 lg:grid-cols-[220px_1fr] lg:gap-14 lg:px-12 lg:py-16">
          <GridCornerHandles top />
          <LegalToc sections={sections} />
          <div className="divide-border max-w-3xl divide-y">
            {sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="scroll-mt-28 py-8 first:pt-0 last:pb-0"
              >
                <h2
                  id={`${section.id}-title`}
                  className="text-foreground flex items-baseline gap-3 text-xl font-semibold tracking-tight"
                >
                  <span className="text-primary-ink text-sm font-semibold tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {section.title}
                </h2>
                <div className="text-foreground/80 mt-4 space-y-3 text-[15px] leading-7">
                  {section.body}
                </div>
              </section>
            ))}
          </div>
        </div>
        <KeepExploring links={related} title="Related pages" eyebrow="Keep reading" />
      </div>
    </div>
  )
}
