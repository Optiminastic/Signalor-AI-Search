import type * as Navigation from 'next/navigation'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { ENGINES } from '@/features/site/components/home/engines'

import { nextId } from '../../hooks/useTour'

import { AgentView } from './AgentView'
import { ApprovalsView } from './ApprovalsView'
import { ProductShowcase } from './ProductShowcase'
import { PromptsView } from './PromptsView'
import { SHOWCASE_TABS, TRACKED_PROMPTS } from './showcase-data'

// The links on the page read the app router, which only exists inside a running app.
vi.mock('next/navigation', async original => ({
  ...(await original<typeof Navigation>()),
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }),
}))

describe('nextId', () => {
  it('visits every item, then goes back to the first', () => {
    const ids = ['a', 'b', 'c'] as const
    expect(ids.map(id => nextId(ids, id))).toEqual(['b', 'c', 'a'])
  })
})

describe('ProductShowcase', () => {
  it('names every tab and says the figures are an example', () => {
    const html = renderToStaticMarkup(<ProductShowcase />)
    for (const tab of SHOWCASE_TABS) expect(html).toContain(tab.label)
    expect(html).toContain('Sample data')
  })

  it('only credits engines the product tracks', () => {
    const names = ENGINES.map(engine => engine.name)
    for (const prompt of TRACKED_PROMPTS) {
      for (const engine of prompt.namedBy) expect(names).toContain(engine)
    }
    const html = renderToStaticMarkup(<PromptsView />)
    for (const prompt of TRACKED_PROMPTS) expect(html).toContain(prompt.question)
    expect(html).toContain('Sample data')
  })

  it('says nothing goes out without approval', () => {
    expect(renderToStaticMarkup(<AgentView />)).toContain('until you approve it')
    expect(renderToStaticMarkup(<ApprovalsView />)).toContain('Approve')
  })
})
