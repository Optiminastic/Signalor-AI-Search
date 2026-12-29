import { SignalRings } from '@/features/site/components/ai-visibility-tracker/signal-rings'
import { PageBackdrop } from '@/features/site/components/contact-sales/page-backdrop'
import { FeatureBlock } from '@/features/site/components/feature-page/feature-block'
import { FeatureBoard } from '@/features/site/components/feature-page/feature-board'
import { HomeFaq } from '@/features/site/components/landing/home-faq'
import { GridCornerHandles } from '@/features/site/components/landing/home-grid'
import { RiseIn } from '@/features/site/components/motion/rise-in'
import { KeepExploring } from '@/features/site/components/tools/keep-exploring'
import {
  SITEMAP_BLOCKS,
  SITEMAP_EXAMPLE,
  SITEMAP_EXPLORE,
} from '@/features/site/lib/sitemap/page-content'
import { SITEMAP_GENERATOR_FAQ } from '@/features/site/lib/tool-faqs'

import { SitemapTool } from './sitemap-tool'

function Hero(): React.JSX.Element {
  return (
    <section className="relative overflow-hidden px-6 pt-14 pb-16 md:pt-20 md:pb-20 lg:px-12">
      <SignalRings className="text-primary/15 top-[-260px] left-1/2 h-[820px] w-[820px] -translate-x-1/2" />
      <div className="relative mx-auto max-w-3xl text-center">
        <div className="bg-card ring-border inline-flex items-center gap-2 rounded-full px-3 py-1 shadow-sm ring-1 shadow-black/5">
          <span className="bg-primary h-1.5 w-1.5 rounded-full" aria-hidden />
          <span className="text-foreground text-sm">Free tool · No account needed</span>
        </div>
        <h1 className="site-hero-enter text-foreground mt-7 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[56px] lg:leading-[1.05]">
          Free sitemap generator
        </h1>
        <p className="site-hero-enter-late text-muted-foreground mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-balance">
          Enter your website. We open its pages, leave out the ones that don't belong, and give you
          a sitemap.xml ready to publish.
        </p>
      </div>
      <SitemapTool>
        <RiseIn>
          <FeatureBoard panels={SITEMAP_EXAMPLE} />
        </RiseIn>
      </SitemapTool>
    </section>
  )
}

/** The sitemap generator page: the same rail, hero and blocks as the feature pages. */
export function SitemapPage(): React.JSX.Element {
  return (
    <div className="relative">
      <PageBackdrop />
      <div className="border-border relative mx-auto max-w-6xl border-x">
        <GridCornerHandles top bottom />
        <Hero />
        {SITEMAP_BLOCKS.map(block => (
          <FeatureBlock key={block.id} block={block} />
        ))}
        <HomeFaq items={SITEMAP_GENERATOR_FAQ} />
        <KeepExploring links={SITEMAP_EXPLORE} title="Keep exploring" eyebrow="Related" />
      </div>
    </div>
  )
}
