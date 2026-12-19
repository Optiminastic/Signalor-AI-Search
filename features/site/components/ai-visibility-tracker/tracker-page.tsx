import { TrackerChecklist } from '@/features/site/components/ai-visibility-tracker/tracker-checklist'
import { TrackerEngineTabs } from '@/features/site/components/ai-visibility-tracker/tracker-engine-tabs'
import { TrackerExplainer } from '@/features/site/components/ai-visibility-tracker/tracker-explainer'
import { TrackerFeatures } from '@/features/site/components/ai-visibility-tracker/tracker-features'
import { TrackerHero } from '@/features/site/components/ai-visibility-tracker/tracker-hero'
import { TrackerSteps } from '@/features/site/components/ai-visibility-tracker/tracker-steps'
import { PageBackdrop } from '@/features/site/components/contact-sales/page-backdrop'
import { HomeFaq } from '@/features/site/components/landing/home-faq'
import { GridCornerHandles } from '@/features/site/components/landing/home-grid'
import type { ExploreLink } from '@/features/site/components/tools/keep-exploring'
import { KeepExploring } from '@/features/site/components/tools/keep-exploring'
import type { TrackerEngine } from '@/features/site/lib/ai-visibility-trackers'

interface TrackerPageProps {
  engine: TrackerEngine
}

const EXPLORE: ExploreLink[] = [
  {
    href: '/prompt-tracking',
    title: 'Prompt tracking',
    description: 'Choose the buyer questions to monitor across every AI engine.',
  },
  {
    href: '/tools/ai-crawler-checker',
    title: 'AI crawler checker',
    description: 'See which AI bots your robots.txt lets in. Free, no sign-up.',
  },
  {
    href: '/tools/url-analyzer',
    title: 'Free GEO score',
    description: 'Score any page on how ready it is to be cited by AI answers.',
  },
]

/** One /ai-visibility-tracker/[engine] page inside the marketing rail. */
export function TrackerPage({ engine }: TrackerPageProps): React.JSX.Element {
  return (
    <div className="relative">
      <PageBackdrop />
      <div className="border-border relative mx-auto max-w-6xl border-x">
        <GridCornerHandles top bottom />
        <TrackerHero engine={engine} />
        <TrackerEngineTabs current={engine.slug} />
        <TrackerFeatures engine={engine} />
        <TrackerExplainer engine={engine} />
        <TrackerSteps engine={engine} />
        <TrackerChecklist engine={engine} />
        <HomeFaq items={engine.faq} />
        <KeepExploring links={EXPLORE} title="Keep exploring" eyebrow="Related" />
      </div>
    </div>
  )
}
