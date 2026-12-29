import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { KeywordList } from './keyword-list'
import type { PromptVolumes } from './use-prompt-volumes'

const NO_VOLUMES: PromptVolumes = { market: '', byPrompt: new Map(), loading: false, ready: true }

describe('KeywordList', () => {
  it('numbers each keyword and gives it a remove button', () => {
    const html = renderToStaticMarkup(
      <KeywordList
        keywords={['crm for startups', 'email tools']}
        volumes={NO_VOLUMES}
        onRemove={() => undefined}
      />,
    )
    expect(html).toContain('crm for startups')
    expect(html).toContain('email tools')
    expect(html).toContain('Remove keyword crm for startups')
    expect(html).toContain('>2<')
  })

  it('shows the monthly searches measured for a keyword', () => {
    const volumes: PromptVolumes = {
      market: 'India',
      byPrompt: new Map([
        ['email tools', { prompt: 'email tools', keyword: 'email tools', volume: 1900 }],
      ]),
      loading: false,
      ready: true,
    }
    const html = renderToStaticMarkup(
      <KeywordList keywords={['email tools']} volumes={volumes} onRemove={() => undefined} />,
    )
    expect(html).toContain('1.9K')
  })
})
