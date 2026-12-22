/** Sample pickup forecast for design previews (NEXT_PUBLIC_OVERVIEW_DEMO). */
import type { Pickup } from '@/lib/api/pickup'

export const SAMPLE_PICKUP: Pickup = {
  telemetry: true,
  window_days: 90,
  forecast: { min_days: 9, max_days: 13, confidence: 'measured' },
  parts: {
    crawl_wait: { median: 5, p75: 7, samples: 41, source: 'answer_recrawl' },
    citation_lag: { median: 4, p75: 6, samples: 12, source: 'crawl_to_citation' },
  },
  citations_without_crawl: 2,
  bots: {
    answer: {
      recrawl_days: 10,
      last_hit: '2026-11-29T08:00:00Z',
      hits_30d: 64,
      bots: ['oai-searchbot', 'perplexitybot'],
    },
    training: {
      recrawl_days: 18,
      last_hit: '2026-11-26T14:00:00Z',
      hits_30d: 22,
      bots: ['claudebot', 'gptbot'],
    },
  },
  paths: [],
}
