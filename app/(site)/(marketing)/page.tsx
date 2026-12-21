import type { Metadata } from 'next'

import { CitedBand } from '@/features/site/components/home/CitedBand'
import { CtaPanel } from '@/features/site/components/home/CtaPanel'
import { AnswerBand } from '@/features/site/components/home/AnswerBand'
import { BentoGrid } from '@/features/site/components/home/bento/BentoGrid'
import { FaqSection } from '@/features/site/components/home/FaqSection'
import { HeroSection } from '@/features/site/components/home/HeroSection'
import { HomeHeader } from '@/features/site/components/home/HomeHeader'
import { HomeMotionScope } from '@/features/site/components/home/home-motion'
import { HomeThemeScope } from '@/features/site/components/home/home-theme'
import { HowItWorksDark } from '@/features/site/components/home/HowItWorksDark'
import { OverviewSection } from '@/features/site/components/home/OverviewSection'
import { PricingTeaser } from '@/features/site/components/home/PricingTeaser'
import { ProductShowcase } from '@/features/site/components/home/ProductShowcase'
import { SiteFooter } from '@/features/site/components/home/SiteFooter'
import { JsonLd } from '@/features/site/components/seo/json-ld'
import {
  AGGREGATE_RATING,
  breadcrumbJsonLd,
  buildMetadata,
  faqJsonLd,
  SITE_BRAND,
  SITE_URL,
} from '@/features/site/lib/seo'

const HOMEPAGE_FAQ = [
  {
    question: 'What is signalor.ai?',
    answer:
      'signalor.ai is an AI visibility and GEO platform. It shows how ChatGPT, Claude, Gemini, Perplexity and other AI engines mention your brand, which sources they cite, and what to fix on your site first.',
  },
  {
    question: 'How is a GEO score different from AI visibility?',
    answer:
      'Your GEO score summarises what the audit finds on your page, such as how clearly it explains your offering. AI visibility shows how often your brand appears in AI answers to the questions you track.',
  },
  {
    question: 'Can I see which sources AI cites?',
    answer:
      'Yes. Open a tracked answer to see the sources it cites and the brands it mentions. You can use this to check whether AI cited a page on your site, a competitor’s site or a third-party source.',
  },
  {
    question: 'How do I check if AI recommends my brand?',
    answer:
      'Track questions buyers ask about your category, such as “What are the best CRM tools for small businesses?” signalor.ai shows which AI models mention or recommend your brand in their answers.',
  },
  {
    question: 'How can I improve my website’s visibility in AI search?',
    answer:
      'Start by checking whether your key pages clearly explain what you offer and answer common buyer questions. A signalor.ai GEO audit checks your content, structured data and technical setup, then shows which fixes to prioritise.',
  },
  {
    question: 'How can I compare my brand’s AI visibility with competitors?',
    answer:
      'Track your brand and competitors across the same buyer questions and AI models. signalor.ai shows how often each brand appears and helps you spot questions where competitors are recommended and your brand is missing.',
  },
  {
    question: 'Which AI engines does signalor.ai track?',
    answer:
      'signalor.ai tracks brand presence and citations across ChatGPT (OpenAI), Claude (Anthropic), Gemini (Google), Perplexity, Google AI Overviews, Microsoft Copilot, Grok (xAI), and DeepSeek. Engine coverage varies by plan; the Max plan includes all engines.',
  },
  {
    question: 'How do I get started with signalor.ai?',
    answer:
      'Paste any public URL into the free analyzer at signalor.ai. You’ll get a GEO score, citation signals, and a prioritised fix list, with no install required. Create an account when you want to save runs and track changes over time.',
  },
  {
    question: 'Does signalor.ai work with Shopify and WordPress?',
    answer:
      'Yes. signalor.ai offers a Shopify integration that scores product and content pages, and a self-hosted WordPress plugin (signalor-geo) that surfaces recommendations and applies one-click schema fixes inside the WordPress admin.',
  },
]

export const metadata: Metadata = {
  ...buildMetadata({
    description:
      'SignalorAI scores, monitors, and improves how ChatGPT, Claude, Gemini, Perplexity, and Google AI cite your brand. Free GEO + AEO audit, paste any URL to start.',
    path: '/',
  }),
  // Absolute title bypasses the root "%s | SignalorAI" template so the brand
  // leads the SERP (helps the brand-term ranking) without a redundant suffix.
  title: { absolute: 'SignalorAI | AI Visibility & GEO Platform for AI Search' },
}

const homeProductJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: SITE_BRAND,
  description:
    'GEO and AEO platform that scores how AI engines cite your brand and ships prioritized fixes.',
  brand: { '@type': 'Brand', name: 'SignalorAI' },
  url: SITE_URL,
  image: `${SITE_URL}/icon.svg`,
  offers: {
    '@type': 'AggregateOffer',
    priceCurrency: 'GBP',
    lowPrice: '0',
    highPrice: '79.99',
    offerCount: 3,
    url: `${SITE_URL}/pricing`,
  },
  aggregateRating: AGGREGATE_RATING,
  // No `review` array: it was built from TESTIMONIALS, and the testimonials
  // section no longer renders on this page. Review markup must describe content
  // the visitor can actually see, so emitting it without the quotes on the page
  // is structured-data spam rather than an oversight.
}

export default function HomePage(): JSX.Element {
  return (
    <HomeThemeScope>
      <JsonLd id="ld-home-breadcrumb" data={breadcrumbJsonLd([{ name: 'Home', path: '/' }])} />
      <JsonLd id="ld-home-faq" data={faqJsonLd(HOMEPAGE_FAQ)} />
      <JsonLd id="ld-home-product" data={homeProductJsonLd} />

      <HomeHeader />
      <HomeMotionScope>
        <main className="relative">
          <HeroSection />
          <ProductShowcase />
          <OverviewSection />
          <BentoGrid />
          <AnswerBand />
          <HowItWorksDark />
          <CitedBand />
          <PricingTeaser />
          <FaqSection items={HOMEPAGE_FAQ} />
          <CtaPanel />
        </main>
        <SiteFooter />
      </HomeMotionScope>
    </HomeThemeScope>
  )
}
