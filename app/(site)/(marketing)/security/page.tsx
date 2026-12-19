import type { Metadata } from 'next'

import { FeatureRoute } from '@/features/site/components/feature-page/feature-route'
import { SECURITY } from '@/features/site/lib/feature-pages/security'
import { buildMetadata } from '@/features/site/lib/seo'

export const metadata: Metadata = buildMetadata({ ...SECURITY.seo, path: SECURITY.path })

export default function SecurityPage(): React.JSX.Element {
  return <FeatureRoute page={SECURITY} />
}
