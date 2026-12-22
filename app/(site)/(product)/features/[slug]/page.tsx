import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { FeatureRoute } from '@/features/site/components/feature-page/feature-route'
import { FEATURE_PAGES, findFeaturePage } from '@/features/site/lib/feature-pages/registry'
import { buildMetadata } from '@/features/site/lib/seo'

interface FeatureRouteProps {
  params: Promise<{ slug: string }>
}

// Only the four feature pages exist; anything else is a 404 at build time.
export const dynamicParams = false

export function generateStaticParams(): Array<{ slug: string }> {
  return Object.keys(FEATURE_PAGES).map(slug => ({ slug }))
}

export async function generateMetadata({ params }: FeatureRouteProps): Promise<Metadata> {
  const page = findFeaturePage((await params).slug)
  if (!page) return {}
  return buildMetadata({ ...page.seo, path: page.path })
}

export default async function FeaturePage({
  params,
}: FeatureRouteProps): Promise<React.JSX.Element> {
  const page = findFeaturePage((await params).slug)
  if (!page) notFound()
  return <FeatureRoute page={page} tabs />
}
