import { MarketingShell } from '@/features/landing/components/MarketingShell'
import { AiCrawlerCheckInline } from '@/features/site/components/tools/ai-crawler-check-inline'
import { AiCrawlerGuide } from '@/features/site/components/tools/ai-crawler-guide'
import { ToolPage } from '@/features/site/components/tools/tool-page'
import { AI_CRAWLER_FAQ } from '@/features/site/lib/tool-faqs'

export default function AiCrawlerCheckerPage(): React.JSX.Element {
  return (
    <MarketingShell backdrop>
      <ToolPage
        faq={AI_CRAWLER_FAQ}
        theme="emerald"
        eyebrow="[ free tool · no account needed ]"
        title="AI crawler"
        titleAccent="checker"
        description="See which AI bots your robots.txt lets into your site, which it turns away, and the exact rule behind each answer."
        secondaryDescription="The AI crawler checker reads your live robots.txt, or a file you paste, and reports for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Googlebot, Google-Extended, Bingbot and CCBot whether each may crawl your site. It follows RFC 9309: a bot's own User-agent group wins over the * group."
        form={<AiCrawlerCheckInline />}
        features={[
          {
            title: '12 bots, one check',
            description:
              'OpenAI, Anthropic, Perplexity, Google, Bing and Common Crawl, grouped by company.',
          },
          {
            title: 'The rule behind it',
            description:
              'Each verdict names the group and line that decided it, so you know what to edit.',
          },
          {
            title: 'Test before you publish',
            description: 'Paste a draft robots.txt to check your changes before they go live.',
          },
        ]}
        extra={<AiCrawlerGuide />}
      />
    </MarketingShell>
  )
}
