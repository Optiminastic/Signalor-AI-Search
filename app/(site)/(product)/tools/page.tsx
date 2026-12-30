import Link from 'next/link'
import type { ComponentType } from 'react'

import { MarketingShell } from '@/features/landing/components/MarketingShell'

import {
  ArrowRight,
  Globe,
  Bot,
  FileText,
  MessageSquare,
  BarChart3,
  ListChecks,
  Map,
  Radar,
} from '@/features/site/components/icons'
import { PageBackdrop } from '@/features/site/components/contact-sales/page-backdrop'
import { HomeFaq } from '@/features/site/components/landing/home-faq'
import { GridCornerHandles } from '@/features/site/components/landing/home-grid'
import { JsonLd } from '@/features/site/components/seo/json-ld'
import { TOOL_PREVIEWS } from '@/features/site/components/tools/tool-previews'
import { ToolsHeroFloaters } from '@/features/site/components/tools/tools-hero-floaters'
import { buildMetadata, faqJsonLd } from '@/features/site/lib/seo'
import { TOOLS_FAQ } from '@/features/site/lib/tools-content'
import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'

export const metadata = buildMetadata({
  title: 'Free GEO & AI Visibility Tools',
  description:
    'Free, no-signup tools to check your AI search visibility: GEO score, llms.txt readiness, schema validation, competitor citation share, and domain rating. Built on the Signalor.ai engine.',
  path: '/tools',
  keywords: [
    'free GEO tools',
    'AI visibility tools',
    'free SEO AI tools',
    'GEO score checker',
    'llms.txt checker',
    'schema validator',
    'competitor analysis tool',
    'domain rating checker',
    'AI citation tools',
    'generative engine optimization tools',
  ],
})

type Tool = {
  href: string
  title: string
  desc: string
  icon: ComponentType<{ className?: string }>
}

const TOOLS: Tool[] = [
  {
    href: '/tools/url-analyzer',
    title: 'URL analyzer',
    desc: 'Paste any URL for an instant GEO & AI visibility score, schema audit, and top fixes.',
    icon: Globe,
  },
  {
    href: '/tools/ai-crawler-checker',
    title: 'AI crawler checker',
    desc: 'See which AI bots your robots.txt allows or blocks, from GPTBot to PerplexityBot, and why.',
    icon: Bot,
  },
  {
    href: '/tools/llms-txt-generator',
    title: 'llms.txt generator',
    desc: 'Build a ready-to-publish llms.txt from your own pages. Copy or download it.',
    icon: FileText,
  },
  {
    href: '/tools/sitemap-generator',
    title: 'Sitemap generator',
    desc: 'Create a sitemap.xml from your live pages, and see which ones were left out and why.',
    icon: Map,
  },
  {
    href: '/tools/ai-prompt-generator',
    title: 'AI prompt generator',
    desc: 'Turn your brand and category into the questions buyers ask AI. Copy the set and track it.',
    icon: MessageSquare,
  },
  {
    href: '/tools/competitors-analysis',
    title: 'Competitor analysis',
    desc: 'Compare your AI citation share against rivals across ChatGPT, Gemini, and Perplexity.',
    icon: BarChart3,
  },
  {
    href: '/tools/schema-validator',
    title: 'Schema validator',
    desc: 'Validate your JSON-LD and schema.org coverage for AI engines and rich results.',
    icon: ListChecks,
  },
  {
    href: '/tools/domain-rating',
    title: 'Domain rating',
    desc: "Check any domain's authority score (DR) on a 0–100 scale, sourced from Ahrefs.",
    icon: Radar,
  },
]

export default function ToolsIndexPage() {
  return (
    <MarketingShell backdrop>
      <JsonLd id="ld-tools-faq" data={faqJsonLd(TOOLS_FAQ)} />
      <div className="relative">
        <PageBackdrop />
        <div className="border-border relative mx-auto max-w-6xl border-x">
          <GridCornerHandles top bottom />

          {/* ── Hero ────────────────────────────────────────────────────────── */}
          <section className="relative overflow-hidden px-6 pt-14 pb-16 md:pt-20 md:pb-20">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_65%_at_50%_0%,rgba(224,74,61,0.05),transparent_70%)]"
            />
            <ToolsHeroFloaters />
            <div className="relative mx-auto max-w-3xl text-center">
              <div className="bg-card ring-border relative mx-auto flex w-fit items-center gap-2 rounded-full px-3 py-1 shadow-sm ring-1 shadow-black/5">
                <span className="bg-primary h-1.5 w-1.5 rounded-full" aria-hidden />
                <span className="text-foreground text-sm">
                  {TOOLS.length} free tools · no sign-up required
                </span>
              </div>
              <h1 className="site-hero-enter text-foreground mt-8 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Free GEO &amp; AI-visibility{' '}
                <span className="decoration-primary/60 underline decoration-dashed decoration-2 underline-offset-[6px]">
                  tools
                </span>
              </h1>
              <p className="site-hero-enter-late text-muted-foreground mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-balance">
                Run instant, no-signup checks on any domain — GEO score, llms.txt readiness, schema
                coverage, competitor citation share, and domain authority. Each one runs on the same
                engine that powers Signalor.ai.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/tools/url-analyzer"
                  className="bg-primary-strong inline-flex h-11 items-center gap-2 rounded-md px-5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
                >
                  Analyze your site free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="ring-border bg-card text-foreground hover:bg-muted/50 inline-flex h-11 items-center gap-2 rounded-md px-5 text-sm font-medium shadow-sm ring-1 transition"
                >
                  Compare plans
                </Link>
              </div>
            </div>
          </section>

          {/* ── Tools grid: white cells divided by hairlines, each with an example ── */}
          <section className="border-border relative border-t" aria-labelledby="tools-heading">
            <GridCornerHandles top />
            <h2 id="tools-heading" className="sr-only">
              All free tools
            </h2>
            <Stagger
              as="ul"
              className="grid gap-5 px-6 py-10 sm:grid-cols-2 lg:grid-cols-3 lg:px-10 lg:py-12"
            >
              {TOOLS.map(tool => {
                const Preview = TOOL_PREVIEWS[tool.href]
                return (
                  <StaggerItem as="li" key={tool.href}>
                    <Link
                      href={tool.href}
                      className="group ring-border hover:ring-primary/40 flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 shadow-black/5 transition-all hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="border-border bg-muted/50 flex min-h-[10.5rem] flex-col justify-center border-b p-4">
                        {Preview ? <Preview /> : null}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center gap-2.5">
                          <span className="bg-primary/10 grid h-9 w-9 shrink-0 place-items-center rounded-lg">
                            <tool.icon className="text-primary-ink h-[18px] w-[18px]" aria-hidden />
                          </span>
                          <h3 className="text-foreground text-[17px] font-semibold tracking-tight">
                            {tool.title}
                          </h3>
                        </div>
                        <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                          {tool.desc}
                        </p>
                        <span className="bg-card text-foreground ring-border group-hover:bg-primary-strong mt-auto inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md text-sm font-semibold shadow-sm ring-1 shadow-black/5 transition-colors group-hover:text-white group-hover:ring-transparent [&:not(:first-child)]:mt-5">
                          Open tool
                          <ArrowRight className="h-4 w-4" aria-hidden />
                        </span>
                      </div>
                    </Link>
                  </StaggerItem>
                )
              })}
            </Stagger>
          </section>

          {/* ── FAQ (shared landing design) ─────────────────────────────────── */}
          <HomeFaq items={TOOLS_FAQ} />
        </div>
      </div>
    </MarketingShell>
  )
}
