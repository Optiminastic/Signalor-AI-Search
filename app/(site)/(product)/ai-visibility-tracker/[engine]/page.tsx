import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { MarketingShell } from '@/features/landing/components/MarketingShell'
import { TrackerPage } from '@/features/site/components/ai-visibility-tracker/tracker-page'
import { JsonLd } from '@/features/site/components/seo/json-ld'
import {
  findTracker,
  TRACKER_ENGINES,
  trackerPath,
} from '@/features/site/lib/ai-visibility-trackers'
import { breadcrumbJsonLd, buildMetadata, faqJsonLd } from '@/features/site/lib/seo'

interface TrackerRouteProps {
  params: Promise<{ engine: string }>
}

// Only the six engines exist; anything else is a 404 at build time.
export const dynamicParams = false

export function generateStaticParams(): Array<{ engine: string }> {
  return TRACKER_ENGINES.map(engine => ({ engine: engine.slug }))
}

export async function generateMetadata({ params }: TrackerRouteProps): Promise<Metadata> {
  const engine = findTracker((await params).engine)
  if (!engine) return {}
  return buildMetadata({
    title: engine.seo.title,
    description: engine.seo.description,
    path: trackerPath(engine.slug),
    keywords: engine.seo.keywords,
  })
}

export default async function AiVisibilityTrackerPage({
  params,
}: TrackerRouteProps): Promise<React.JSX.Element> {
  const engine = findTracker((await params).engine)
  if (!engine) notFound()
  return (
    <MarketingShell backdrop>
      <JsonLd
        id="ld-tracker-breadcrumb"
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'AI Visibility', path: '/ai-visibility' },
          { name: `${engine.name} tracker`, path: trackerPath(engine.slug) },
        ])}
      />
      <JsonLd id="ld-tracker-faq" data={faqJsonLd(engine.faq)} />
      <TrackerPage engine={engine} />
    </MarketingShell>
  )
}
