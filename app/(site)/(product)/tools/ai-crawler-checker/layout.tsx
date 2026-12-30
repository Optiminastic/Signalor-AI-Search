import type { Metadata } from 'next'

import { JsonLd } from '@/features/site/components/seo/json-ld'
import { breadcrumbJsonLd, buildMetadata, faqJsonLd, SITE_URL } from '@/features/site/lib/seo'
import { AI_CRAWLER_FAQ } from '@/features/site/lib/tool-faqs'

export const metadata: Metadata = buildMetadata({
  title: 'Free AI Crawler Checker: Is GPTBot Blocked by Your robots.txt?',
  description:
    'See which AI bots your robots.txt allows and blocks: GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended and 7 more, with the exact rule behind each verdict. Free, no sign-up.',
  path: '/tools/ai-crawler-checker',
  keywords: [
    'AI crawler checker',
    'robots.txt AI bots',
    'is GPTBot blocked',
    'GPTBot robots.txt',
    'ClaudeBot robots.txt',
    'PerplexityBot checker',
    'OAI-SearchBot',
    'Google-Extended',
    'block AI crawlers',
    'AI bot access checker',
  ],
})

const toolJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Signalor.ai AI Crawler Checker',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  url: `${SITE_URL}/tools/ai-crawler-checker`,
  description:
    'Free checker that reads a robots.txt file and reports, for 12 AI and search bots, whether each may crawl the site and which rule decided it.',
  featureList: [
    'Checks a live robots.txt or a pasted file',
    'Verdicts for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Googlebot, Google-Extended, Bingbot and CCBot',
    'Shows the User-agent group and rule behind each verdict',
  ],
}

export default function AiCrawlerCheckerLayout({
  children,
}: {
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <>
      <JsonLd
        id="ld-ai-crawler-breadcrumb"
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Free Tools', path: '/tools' },
          { name: 'AI Crawler Checker', path: '/tools/ai-crawler-checker' },
        ])}
      />
      <JsonLd id="ld-ai-crawler-tool" data={toolJsonLd} />
      <JsonLd id="ld-ai-crawler-faq" data={faqJsonLd(AI_CRAWLER_FAQ)} />
      {children}
    </>
  )
}
