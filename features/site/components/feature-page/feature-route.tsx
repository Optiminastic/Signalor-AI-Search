import { JsonLd } from '@/features/site/components/seo/json-ld'
import { FeaturePage } from '@/features/site/components/feature-page/feature-page'
import { MarketingShell } from '@/features/landing/components/MarketingShell'
import type { FeaturePageContent } from '@/features/site/lib/feature-pages/types'
import { breadcrumbJsonLd, faqJsonLd } from '@/features/site/lib/seo'

interface FeatureRouteProps {
  page: FeaturePageContent
  tabs?: boolean
}

/** Page body for a route: the marketing shell, breadcrumb and FAQ schema, then the page. */
export function FeatureRoute({ page, tabs = false }: FeatureRouteProps): React.JSX.Element {
  const key = page.path.replaceAll('/', '-')
  return (
    <MarketingShell backdrop>
      <JsonLd id={`ld${key}-breadcrumb`} data={breadcrumbJsonLd(page.breadcrumb)} />
      <JsonLd id={`ld${key}-faq`} data={faqJsonLd(page.faq)} />
      <FeaturePage page={page} tabs={tabs} />
    </MarketingShell>
  )
}
