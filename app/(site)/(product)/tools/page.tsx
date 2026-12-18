import Link from 'next/link'
import type { ComponentType } from 'react'

import { MarketingShell } from '@/features/landing/components/MarketingShell'

import {
  ArrowRight,
  Globe,
  Bot,
  FileText,
  BarChart3,
  ListChecks,
  Radar,
} from '@/features/site/components/icons'
import { PageBackdrop } from '@/features/site/components/contact-sales/page-backdrop'
import { HomeFaq } from '@/features/site/components/landing/home-faq'
import { GridCornerHandles, MeasureBox } from '@/features/site/components/landing/home-grid'
import { JsonLd } from '@/features/site/components/seo/json-ld'
import { TOOL_PREVIEWS } from '@/features/site/components/tools/tool-previews'
import { ToolsHeroFloaters } from '@/features/site/components/tools/tools-hero-floaters'
import { buildMetadata, faqJsonLd } from '@/features/site/lib/seo'
import { TOOLS_FAQ } from '@/features/site/lib/tools-content'

export const metadata = buildMetadata({
  title: 'Free GEO & AI Visibility Tools',
  description:
    'Free, no-signup tools to check your AI search visibility: GEO score, llms.txt readiness, schema validation, competitor citation share, and domain rating. Built on the SignalorAI engine.',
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
    <MarketingShell>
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
              <MeasureBox className="mx-auto w-fit">
                <div className="bg-card ring-border relative flex items-center gap-2 rounded-full px-3 py-1 shadow-sm ring-1 shadow-black/5">
                  <span className="bg-primary h-1.5 w-1.5 rounded-full" aria-hidden />
                  <span className="text-foreground text-sm">
                    {TOOLS.length} free tools · no sign-up required
                  </span>
                </div>
              </MeasureBox>
              <h1 className="text-foreground mt-8 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Free GEO &amp; AI-visibility{' '}
                <span className="decoration-primary/60 underline decoration-dashed decoration-2 underline-offset-[6px]">
                  tools
                </span>
              </h1>
              <p className="text-muted-foreground mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-balance">
                Run instant, no-signup checks on any domain — GEO score, llms.txt readiness, schema
                coverage, competitor citation share, and domain authority. Each one runs on the same
                engine that powers SignalorAI.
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
            <ul className="bg-border grid gap-px sm:grid-cols-2 lg:grid-cols-3">
              {TOOLS.map(tool => {
                const Preview = TOOL_PREVIEWS[tool.href]
                return (
                  <li key={tool.href} className="bg-white">
                    <Link
                      href={tool.href}
                      className="group hover:bg-muted/30 flex h-full flex-col p-6 transition-colors lg:p-8"
                    >
                      {Preview ? <Preview /> : null}
                      <div className="mt-6 flex items-center gap-2.5">
                        <span className="ring-border bg-muted/50 grid h-8 w-8 shrink-0 place-items-center rounded-md ring-1">
                          <tool.icon className="text-primary-ink h-4 w-4" aria-hidden />
                        </span>
                        <h3 className="text-foreground group-hover:text-primary-ink text-[17px] font-semibold tracking-tight transition-colors">
                          {tool.title}
                        </h3>
                      </div>
                      <p className="text-muted-foreground mt-2.5 text-sm leading-relaxed">
                        {tool.desc}
                      </p>
                      <span className="text-primary-ink mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium transition-[gap] group-hover:gap-1.5">
                        Open tool
                        <ArrowRight className="h-4 w-4" aria-hidden />
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* ── FAQ (shared landing design) ─────────────────────────────────── */}
          <HomeFaq items={TOOLS_FAQ} />
        </div>
      </div>
    </MarketingShell>
  )
}
