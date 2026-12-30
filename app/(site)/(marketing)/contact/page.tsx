import type { Metadata } from 'next'

import { MarketingShell } from '@/features/landing/components/MarketingShell'

import { ProductPageRail } from '@/features/site/components/landing/product-page-rail'
import { GrowthLeadCard } from '@/features/site/components/growth-lead/growth-lead-card'
import { Search, Sparkles, MessageSquare, type LucideIcon } from '@/features/site/components/icons'
import { buildMetadata } from '@/features/site/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: "Let's Get Your Website Growing | signalor.ai",
  description:
    'Tell us about your business and goals. We will show you how the signalor.ai agent can improve your visibility across Google search, AI search, and answer engines.',
  path: '/contact',
})

const SERVICES_SUMMARY: readonly { tag: string; text: string; icon: LucideIcon }[] = [
  { tag: 'SEO', text: 'Rank higher in Google search results.', icon: Search },
  { tag: 'GEO', text: 'Get cited by ChatGPT, Gemini, and Perplexity.', icon: Sparkles },
  { tag: 'AEO', text: 'Become the answer in AI Overviews and assistants.', icon: MessageSquare },
]

function ContactIntro(): JSX.Element {
  return (
    <div>
      <h1 className="site-hero-enter text-foreground text-[40px] leading-[1] font-bold tracking-[-0.03em] sm:text-5xl lg:text-[56px]">
        Let&apos;s get your website
        <br />
        <span className="text-[#d92d20]">growing.</span>
      </h1>
      <p className="text-muted-foreground mt-5 max-w-[460px] text-[16px] leading-relaxed">
        Tell us a little about your business. We&apos;ll explore how our AI agent can help improve
        your online visibility.
      </p>
      <ul className="mt-7 space-y-3.5">
        {SERVICES_SUMMARY.map(({ tag, text, icon: Icon }) => (
          <li key={tag} className="flex items-center gap-4">
            <span className="bg-primary/8 grid h-12 w-12 shrink-0 place-content-center rounded-full">
              <Icon className="text-foreground h-5 w-5" strokeWidth={1.6} aria-hidden />
            </span>
            <div>
              <p className="text-foreground text-[15.5px] font-semibold tracking-tight">{tag}</p>
              <p className="text-muted-foreground mt-0.5 text-[13px]">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function ContactPage(): JSX.Element {
  return (
    <MarketingShell backdrop>
      <ProductPageRail>
        <section className="relative px-6 py-14 lg:px-12 lg:py-16">
          <div className="relative grid w-full items-center gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-12">
            <ContactIntro />
            <div className="site-hero-enter-late">
              <GrowthLeadCard />
            </div>
          </div>
        </section>
      </ProductPageRail>
    </MarketingShell>
  )
}
