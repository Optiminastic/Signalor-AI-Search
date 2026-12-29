import { MarketingShell } from '@/features/landing/components/MarketingShell'
import { SitemapPage } from '@/features/site/components/tools/sitemap-generator/sitemap-page'

export default function SitemapGeneratorPage(): React.JSX.Element {
  return (
    <MarketingShell backdrop>
      <SitemapPage />
    </MarketingShell>
  )
}
