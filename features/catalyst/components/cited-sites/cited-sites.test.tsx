import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { engineMap, shortName } from '@/features/catalyst/components/cited-sites/engine-map'
import { EngineMap } from '@/features/catalyst/components/cited-sites/EngineMap'
import { SiteGroup } from '@/features/catalyst/components/cited-sites/SiteGroup'
import type { CitedSite } from '@/lib/api/cited-sites'

const site = (domain: string, engines = ['chatgpt'], prompts = 1): CitedSite => ({
  domain,
  engines,
  prompts,
})
const FIVE = ['a.com', 'b.com', 'c.com', 'd.com', 'e.com'].map(d => site(d))

describe('engineMap', () => {
  it('draws one line for each engine that cited a site, and none for the rest', () => {
    const map = engineMap([site('a.com', ['chatgpt', 'claude']), site('b.com', ['llama'])], true)
    expect(map.lines).toHaveLength(2)
  })

  it('leaves "You" out when AI already cited the brand', () => {
    expect(engineMap(FIVE, false).you).toBeUndefined()
    expect(renderToStaticMarkup(<EngineMap sites={FIVE} showYou={false} />)).not.toContain(
      'Not connected',
    )
    expect(renderToStaticMarkup(<EngineMap sites={FIVE} showYou />)).toContain('Not connected')
  })
})

describe('shortName', () => {
  it('drops the ending', () => {
    expect(shortName('trustpilot.com')).toBe('trustpilot')
    expect(shortName('bbc.co.uk')).toBe('bbc')
    expect(shortName('docs.example.io')).toBe('docs.example')
  })
})

describe('SiteGroup', () => {
  const html = (count: number, sites: CitedSite[]): string =>
    renderToStaticMarkup(<SiteGroup title="On request" hint="Ask" group={{ count, sites }} />)

  it('shows three and counts the rest', () => {
    const markup = html(8, FIVE.slice(0, 4))
    expect(markup).toContain('and 5 more')
    expect(markup).not.toContain('d.com')
  })

  it('says which cited site a similar one stands in for', () => {
    const markup = html(1, [{ ...site('techblog.com'), like: 'slack.com' }])
    expect(markup).toContain('similar to slack.com')
    expect(markup).not.toContain('1 prompt')
  })

  it('shows all four when that is everything', () => {
    const markup = html(4, FIVE.slice(0, 4))
    expect(markup).toContain('d.com')
    expect(markup).not.toContain('more')
  })
})
