import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { enginesNote } from '@/features/catalyst/components/crawlers/ai-pages-note'
import { VolumeRow } from '@/features/catalyst/components/crawlers/CrawlerBreakdownCards'

describe('AI cited pages', () => {
  it('lists the assistants a page was visited from, busiest first', () => {
    const page = {
      path: '/pricing',
      sessions: 12,
      engines: [
        { engine: 'ChatGPT', sessions: 8 },
        { engine: 'Perplexity', sessions: 4 },
      ],
    }
    expect(enginesNote(page)).toBe('ChatGPT 8 · Perplexity 4')
  })

  it('shows the note under the page and the visits beside it', () => {
    const html = renderToStaticMarkup(
      <VolumeRow label="/pricing" note="ChatGPT 8" hits={12} max={12} color="#e04a3d" />,
    )
    expect(html).toContain('/pricing')
    expect(html).toContain('ChatGPT 8')
    expect(html).toContain('>12<')
  })

  it('leaves the note out when there is none', () => {
    const html = renderToStaticMarkup(<VolumeRow label="/a" hits={1} max={1} color="#e04a3d" />)
    expect(html).not.toContain('text-[11px]')
  })
})
