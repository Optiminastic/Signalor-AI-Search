import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { PagesByBotCard } from '@/features/catalyst/components/crawlers/PagesByBotCard'
import type { CrawlerLogsData } from '@/hooks/useCrawlerLogs'
import { crawlerLogsSchema } from '@/lib/api/crawler'

const BOTS = [
  { bot: 'gptbot', label: 'GPTBot', hits: 5, color: '#000' },
  { bot: 'claudebot', label: 'ClaudeBot', hits: 1, color: '#000' },
  { bot: 'bytespider', label: 'Bytespider', hits: 1, color: '#000' },
]

function data(pages: unknown[]): CrawlerLogsData {
  const raw = crawlerLogsSchema.parse({ ingest_token: 't', total_hits: 6, bots: BOTS, pages })
  return { raw, bots: BOTS, days: [], maxDay: 1 }
}

describe('PagesByBotCard', () => {
  it('shows one row per page and one column per bot that visited those pages', () => {
    const pages = [
      { path: '/pricing', hits: 4, bots: { gptbot: 3, claudebot: 1 } },
      { path: '', hits: 2, bots: { gptbot: 2 } },
    ]
    const html = renderToStaticMarkup(<PagesByBotCard data={data(pages)} />)
    expect(html.match(/<tr/g)).toHaveLength(3)
    expect(html).toContain('/pricing')
    expect(html).toContain('ClaudeBot')
    expect(html).not.toContain('Bytespider')
    expect(html).toMatch(/>0<\/td>/)
  })

  it('stays hidden when the server sends no visits per bot', () => {
    const html = renderToStaticMarkup(<PagesByBotCard data={data([{ path: '/', hits: 2 }])} />)
    expect(html).toBe('')
  })
})
