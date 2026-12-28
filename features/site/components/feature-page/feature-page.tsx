import { PageBackdrop } from '@/features/site/components/contact-sales/page-backdrop'
import { FeatureBlock } from '@/features/site/components/feature-page/feature-block'
import { FeatureHero } from '@/features/site/components/feature-page/feature-hero'
import { HomeFaq } from '@/features/site/components/landing/home-faq'
import { GridCornerHandles } from '@/features/site/components/landing/home-grid'
import { KeepExploring } from '@/features/site/components/tools/keep-exploring'
import type { FeaturePageContent } from '@/features/site/lib/feature-pages/types'

interface FeaturePageProps {
  page: FeaturePageContent
}

/** A content-driven marketing page inside the rail: hero, blocks, FAQ, related links. */
export function FeaturePage({ page }: FeaturePageProps): React.JSX.Element {
  return (
    <div className="relative">
      <PageBackdrop />
      <div className="border-border relative mx-auto max-w-6xl border-x">
        <GridCornerHandles top bottom />
        <FeatureHero page={page} />
        {page.blocks.map(block => (
          <FeatureBlock key={block.id} block={block} />
        ))}
        <HomeFaq items={page.faq} />
        <KeepExploring links={page.explore} title="Keep exploring" eyebrow="Related" />
      </div>
    </div>
  )
}
