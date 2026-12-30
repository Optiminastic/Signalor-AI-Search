import type { Metadata } from 'next'
import Link from 'next/link'

import { MarketingShell } from '@/features/landing/components/MarketingShell'
import { ProductPageRail } from '@/features/site/components/landing/product-page-rail'

import { JsonLd } from '@/features/site/components/seo/json-ld'
import { breadcrumbJsonLd, buildMetadata } from '@/features/site/lib/seo'
import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'

export const metadata: Metadata = buildMetadata({
  title: 'Sitemap | All Signalor.ai Pages',
  description:
    'Browse every Signalor.ai page: AI visibility and GEO features, free tools, solutions, integrations, and resources.',
  path: '/site-map',
})

type SitemapGroup = { title: string; links: { href: string; label: string }[] }

const SITEMAP: SitemapGroup[] = [
  {
    title: 'Platform',
    links: [
      { href: '/ai-visibility', label: 'AI visibility scoring' },
      { href: '/features/sitemap-audit', label: 'Sitemap audit' },
      { href: '/recommendations', label: 'GEO fix recommendations' },
      { href: '/prompt-tracking', label: 'Prompt tracking' },
      { href: '/integration', label: 'Integrations' },
      { href: '/pricing', label: 'Pricing' },
    ],
  },
  {
    title: 'AI visibility trackers',
    links: [
      { href: '/ai-visibility-tracker/chatgpt', label: 'ChatGPT tracker' },
      { href: '/ai-visibility-tracker/google-ai-mode', label: 'Google AI Mode tracker' },
      { href: '/ai-visibility-tracker/google-ai-overviews', label: 'Google AI Overviews tracker' },
      { href: '/ai-visibility-tracker/perplexity', label: 'Perplexity tracker' },
      { href: '/ai-visibility-tracker/gemini', label: 'Gemini tracker' },
      { href: '/ai-visibility-tracker/claude', label: 'Claude tracker' },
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
      { href: '/tools/competitors-analysis', label: 'Competitor analysis' },
      { href: '/tools/schema-validator', label: 'Schema validator' },
      { href: '/tools/domain-rating', label: 'Domain rating' },
    ],
  },
  {
    title: 'Solutions',
    links: [
      { href: '/solutions/visibility', label: 'Visibility for brands' },
      { href: '/solutions/fix-playbook', label: 'GEO fix playbook' },
      { href: '/solutions/competitive-lens', label: 'Competitive lens for agencies' },
    ],
  },
  {
    title: 'Integrations',
    links: [
      { href: '/integration/shopify', label: 'Shopify integration' },
      { href: '/integration/wordpress', label: 'WordPress plugin' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about-us', label: 'About Signalor.ai' },
      { href: '/creators-program', label: 'Creators program' },
      { href: '/blog', label: 'Blog & resources' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/policy', label: 'Privacy policy' },
      { href: '/terms', label: 'Terms of service' },
    ],
  },
]

export default function SitemapPage() {
  return (
    <MarketingShell backdrop>
      <JsonLd
        id="ld-sitemap-breadcrumb"
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Sitemap', path: '/site-map' },
        ])}
      />
      <ProductPageRail>
        <section className="px-6 py-16 sm:py-20 lg:px-12">
          <div>
            <h1 className="site-hero-enter text-foreground text-3xl font-semibold tracking-tight sm:text-4xl">
              All Signalor.ai pages
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-neutral-600">
              Every public page on Signalor.ai, grouped by area. Looking for the machine-readable
              version? It&apos;s at{' '}
              <a href="/sitemap.xml" className="text-primary-ink font-medium hover:underline">
                /sitemap.xml
              </a>
              .
            </p>

            <Stagger className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {SITEMAP.map(group => (
                <StaggerItem key={group.title}>
                  <h2 className="text-[11px] font-semibold tracking-[0.2em] text-neutral-900 uppercase">
                    {group.title}
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {group.links.map(link => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="text-sm font-normal text-neutral-600 transition-colors hover:text-neutral-900"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      </ProductPageRail>
    </MarketingShell>
  )
}
