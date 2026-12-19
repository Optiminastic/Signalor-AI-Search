import type { Metadata } from 'next'

import { FeatureRoute } from '@/features/site/components/feature-page/feature-route'
import { ECOMMERCE } from '@/features/site/lib/feature-pages/ecommerce'
import { buildMetadata } from '@/features/site/lib/seo'

export const metadata: Metadata = buildMetadata({ ...ECOMMERCE.seo, path: ECOMMERCE.path })

export default function EcommerceSolutionPage(): React.JSX.Element {
  return <FeatureRoute page={ECOMMERCE} />
}
