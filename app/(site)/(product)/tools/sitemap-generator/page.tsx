import { MarketingShell } from '@/features/landing/components/MarketingShell'
import { SitemapGeneratorInline } from '@/features/site/components/tools/sitemap-generator/sitemap-generator-inline'
import { SitemapGuide } from '@/features/site/components/tools/sitemap-generator/sitemap-guide'
import { ToolPage } from '@/features/site/components/tools/tool-page'
import { SITEMAP_GENERATOR_FAQ } from '@/features/site/lib/tool-faqs'

export default function SitemapGeneratorPage(): React.JSX.Element {
  return (
    <MarketingShell backdrop>
      <ToolPage
        faq={SITEMAP_GENERATOR_FAQ}
        theme="emerald"
        eyebrow="free tool · no account needed"
        title="Free sitemap generator"
        description="Enter your website. We open its pages, leave out the ones that don't belong, and give you a sitemap.xml ready to publish."
        form={<SitemapGeneratorInline />}
        features={[
          {
            title: 'Every page is opened',
            description:
              'Broken pages, redirects, copies and "noindex" pages stay out of your file.',
          },
          {
            title: 'You see what was left out',
            description: 'Each page we skip is listed with the reason, so you can fix it.',
          },
          {
            title: 'Compared with your sitemap',
            description: 'If you already have one, we show the pages it is missing.',
          },
        ]}
        extra={<SitemapGuide />}
      />
    </MarketingShell>
  )
}
