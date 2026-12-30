import type { Metadata } from 'next'

import { JsonLd } from '@/features/site/components/seo/json-ld'
import { breadcrumbJsonLd, buildMetadata, faqJsonLd, SITE_URL } from '@/features/site/lib/seo'
import { LLMS_TXT_GENERATOR_FAQ } from '@/features/site/lib/tool-faqs'

export const metadata: Metadata = buildMetadata({
  title: 'Free llms.txt Generator: Create Your llms.txt File',
  description:
    'Enter your website and get a ready-to-publish llms.txt in the llmstxt.org format, built from your sitemap and page descriptions. Copy or download it. Free, no sign-up.',
  path: '/tools/llms-txt-generator',
  keywords: [
    'llms.txt generator',
    'llms txt generator',
    'create llms.txt',
    'llms.txt file',
    'llms.txt example',
    'llmstxt',
    'llms-full.txt',
    'llms.txt for WordPress',
    'llms.txt for Shopify',
  ],
})

const toolJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'signalor.ai llms.txt Generator',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  url: `${SITE_URL}/tools/llms-txt-generator`,
  description:
    'Free generator that builds an llms.txt file in the llmstxt.org format from a website’s sitemap, page titles and meta descriptions.',
  featureList: [
    'Reads the sitemap, or the homepage links when there is none',
    'Groups pages into key pages, products, docs, blog and policies',
    'Uses each page’s own title and description as its note',
    'Copy or download the finished file',
  ],
}

export default function LlmsTxtGeneratorLayout({
  children,
}: {
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <>
      <JsonLd
        id="ld-llms-txt-breadcrumb"
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Free Tools', path: '/tools' },
          { name: 'llms.txt Generator', path: '/tools/llms-txt-generator' },
        ])}
      />
      <JsonLd id="ld-llms-txt-tool" data={toolJsonLd} />
      <JsonLd id="ld-llms-txt-faq" data={faqJsonLd(LLMS_TXT_GENERATOR_FAQ)} />
      {children}
    </>
  )
}
