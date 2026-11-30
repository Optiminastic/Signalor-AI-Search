/** Sample Signals > AI mentions for design previews (NEXT_PUBLIC_OVERVIEW_DEMO). */
import type { AiMentionQuestion, AiMentions } from '@/lib/api/ai-mentions'

const q = (
  question: string,
  volume: number,
  extra: Partial<AiMentionQuestion> = {},
): AiMentionQuestion => ({
  platform: 'chat_gpt',
  question,
  ai_search_volume: volume,
  answer_excerpt:
    'For tracking how AI assistants describe your brand, look at tools that monitor mentions across ChatGPT and Google’s AI Overviews, show which sources they cite, and suggest fixes.',
  sources: [
    {
      domain: 'g2.com',
      url: 'https://www.g2.com/categories/ai-visibility',
      title: 'Best AI visibility tools',
    },
    { domain: 'reddit.com', url: 'https://www.reddit.com/r/SEO/', title: 'r/SEO discussion' },
  ],
  brand_cited: false,
  competitors_named: [],
  ...extra,
})

export const SAMPLE_AI_MENTIONS: AiMentions = {
  configured: true,
  market: { code: 'GB', name: 'United Kingdom' },
  markets: [
    { code: 'US', name: 'United States' },
    { code: 'GB', name: 'United Kingdom' },
  ],
  chatgpt_market: 'United States',
  last_attempt: { status: 'done', error: '', created_at: '2026-11-30T08:00:00Z' },
  latest: {
    date: '2026-11-30T08:02:00Z',
    mentions: 412,
    ai_search_volume: 18400,
    share: 21.4,
    previous: { date: '2026-11-23T08:02:00Z', mentions: 368, ai_search_volume: 16100, share: 19.8 },
    market: 'GB',
    brand_domain: 'signalor.ai',
    error: '',
    players: [
      {
        domain: 'signalor.ai',
        is_brand: true,
        mentions: 412,
        ai_search_volume: 18400,
        share: 21.4,
        platforms: {},
      },
      {
        domain: 'profound.com',
        is_brand: false,
        mentions: 702,
        ai_search_volume: 30200,
        share: 36.4,
        platforms: {},
      },
      {
        domain: 'peec.ai',
        is_brand: false,
        mentions: 488,
        ai_search_volume: 21900,
        share: 25.3,
        platforms: {},
      },
      {
        domain: 'otterly.ai',
        is_brand: false,
        mentions: 326,
        ai_search_volume: 12700,
        share: 16.9,
        platforms: {},
      },
    ],
    brand_questions: [
      q('how do i track my brand in chatgpt answers', 2900, {
        brand_cited: true,
        competitors_named: ['peec.ai'],
      }),
      q('best generative engine optimization tools', 2400, {
        platform: 'google',
        brand_cited: true,
      }),
      q('what is geo vs seo', 1300, { brand_cited: false }),
    ],
    gap_questions: [
      q('best ai search visibility tool for agencies', 3600, {
        competitors_named: ['profound.com', 'peec.ai'],
      }),
      q('how to get cited by perplexity', 1900, {
        platform: 'google',
        competitors_named: ['otterly.ai'],
      }),
    ],
  },
  trend: [
    { date: '2026-11-16T08:00:00Z', mentions: 341, ai_search_volume: 15200, share: 18.9 },
    { date: '2026-11-23T08:00:00Z', mentions: 368, ai_search_volume: 16100, share: 19.8 },
    { date: '2026-11-30T08:00:00Z', mentions: 412, ai_search_volume: 18400, share: 21.4 },
  ],
}
