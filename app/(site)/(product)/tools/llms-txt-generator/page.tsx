import { MarketingShell } from '@/features/landing/components/MarketingShell'
import { LlmsTxtGeneratorInline } from '@/features/site/components/tools/llms-txt-generator-inline'
import { LlmsTxtGuide } from '@/features/site/components/tools/llms-txt-guide'
import { ToolPage } from '@/features/site/components/tools/tool-page'
import { LLMS_TXT_GENERATOR_FAQ } from '@/features/site/lib/tool-faqs'

export default function LlmsTxtGeneratorPage(): React.JSX.Element {
  return (
    <MarketingShell backdrop>
      <ToolPage
        faq={LLMS_TXT_GENERATOR_FAQ}
        theme="blue"
        eyebrow="[ free tool · no account needed ]"
        title="Free llms.txt"
        titleAccent="generator"
        description="Enter your website and get a clean llms.txt file that points AI tools to your most useful pages."
        secondaryDescription="The llms.txt generator reads your sitemap (or your homepage links when there is no sitemap), leaves out login, cart, search and archive pages, groups the rest into key pages, products and services, docs, blog and policies, and writes each link's note from the page's own title and meta description. The result follows the llmstxt.org format and is ready to copy or download."
        form={<LlmsTxtGeneratorInline />}
        features={[
          {
            title: 'Built from your pages',
            description:
              'Uses your sitemap and each page’s own title and description. Nothing is made up.',
          },
          {
            title: 'Only useful pages',
            description: 'Leaves out login, cart, search, tag and thank-you pages automatically.',
          },
          {
            title: 'Ready to publish',
            description:
              'llmstxt.org format with a heading, summary and grouped links. Copy or download.',
          },
        ]}
        extra={<LlmsTxtGuide />}
      />
    </MarketingShell>
  )
}
