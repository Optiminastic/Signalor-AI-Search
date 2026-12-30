import type { Metadata } from 'next'

import { JsonLd } from '@/features/site/components/seo/json-ld'
import { breadcrumbJsonLd, buildMetadata, faqJsonLd, SITE_URL } from '@/features/site/lib/seo'
import { SITEMAP_GENERATOR_FAQ } from '@/features/site/lib/tool-faqs'

export const metadata: Metadata = buildMetadata({
  title: 'Free Sitemap Generator: Create an XML Sitemap',
  description:
    'Enter your website and get a sitemap.xml ready for Google and Bing. We check up to 500 pages, leave out broken and duplicate ones, and show why. Free, no sign-up.',
  path: '/tools/sitemap-generator',
  keywords: [
    'sitemap generator',
    'free sitemap generator',
    'xml sitemap generator',
    'create sitemap',
    'sitemap.xml generator',
    'sitemap creator',
    'google sitemap generator',
  ],
})

const toolJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Signalor.ai Sitemap Generator',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  url: `${SITE_URL}/tools/sitemap-generator`,
  description:
    'Free generator that opens a website’s pages and builds a sitemap.xml from the ones search engines can index.',
  featureList: [
    'Checks up to 500 pages, no account needed',
    'Leaves out broken, redirected, duplicate and noindex pages',
    'Shows which pages the current sitemap is missing',
    'Download as XML or plain text',
  ],
}

export default function SitemapGeneratorLayout({
  children,
}: {
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <>
      <JsonLd
        id="ld-sitemap-generator-breadcrumb"
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Free Tools', path: '/tools' },
          { name: 'Sitemap Generator', path: '/tools/sitemap-generator' },
        ])}
      />
      <JsonLd id="ld-sitemap-generator-tool" data={toolJsonLd} />
      <JsonLd id="ld-sitemap-generator-faq" data={faqJsonLd(SITEMAP_GENERATOR_FAQ)} />
      {children}
    </>
  )
}
