import type { Metadata } from 'next'

import { JsonLd } from '@/features/site/components/seo/json-ld'
import { breadcrumbJsonLd, buildMetadata, faqJsonLd, SITE_URL } from '@/features/site/lib/seo'
import { AI_PROMPT_GENERATOR_FAQ } from '@/features/site/lib/tool-faqs'

export const metadata: Metadata = buildMetadata({
  title: 'Free AI Prompt Generator: Prompts to Track in AI Search',
  description:
    'Turn your brand, category and customer into a balanced set of prompts to track in ChatGPT, Gemini, Perplexity and Claude. Discovery, comparison, problem and brand questions. Free, no sign-up.',
  path: '/tools/ai-prompt-generator',
  keywords: [
    'AI prompt generator',
    'prompt generator for AI search',
    'AI visibility prompts',
    'prompts to track in ChatGPT',
    'GEO prompt ideas',
  ],
})

const toolJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'signalor.ai AI Prompt Generator',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  url: `${SITE_URL}/tools/ai-prompt-generator`,
  description:
    'Free generator that turns a brand, product category and customer into prompts to track in AI search.',
  featureList: [
    'Discovery, comparison, problem and brand prompts',
    'Optional competitor and location',
    'Copy the full set in one click',
  ],
}

export default function AiPromptGeneratorLayout({
  children,
}: {
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <>
      <JsonLd
        id="ld-prompt-generator-breadcrumb"
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Free Tools', path: '/tools' },
          { name: 'AI Prompt Generator', path: '/tools/ai-prompt-generator' },
        ])}
      />
      <JsonLd id="ld-prompt-generator-tool" data={toolJsonLd} />
      <JsonLd id="ld-prompt-generator-faq" data={faqJsonLd(AI_PROMPT_GENERATOR_FAQ)} />
      {children}
    </>
  )
}
